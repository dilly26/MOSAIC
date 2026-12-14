import jsQR from "jsqr";
import { isAddress } from "@solana/kit";

function read(source: CanvasImageSource, width: number, height: number) {
	const scale = Math.min(1, 1280 / Math.max(width, height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width * scale));
	canvas.height = Math.max(1, Math.round(height * scale));
	const context = canvas.getContext("2d");
	if (!context) throw Error();
	context.drawImage(source, 0, 0, canvas.width, canvas.height);
	const frame = context.getImageData(0, 0, canvas.width, canvas.height);
	return jsQR.default(frame.data, frame.width, frame.height)?.data;
}

function matchPayment(code: string) {
	for (const link of document.querySelectorAll<HTMLAnchorElement>(
		"[data-transfer] a",
	)) {
		if (link.getAttribute("href") !== code) continue;
		const pay =
			link.parentElement?.querySelector<HTMLButtonElement>("[data-pay]");
		if (pay && !pay.disabled && Number(pay.dataset.expiry) > Date.now())
			return pay;
	}
}

export function openScanner(trigger: HTMLButtonElement) {
	const payment = trigger.dataset.scan === "payment";
	const dialog = document.createElement("dialog");
	dialog.className = "scanner";
	dialog.setAttribute("aria-labelledby", "scan-title");
	dialog.innerHTML = `<h2 id="scan-title">${payment ? "Scan payment QR" : "Scan address QR"}</h2>
	<p>${payment ? "Use an open devnet request from this group." : "Use a public Solana address. Never scan a private key."} Images stay on this device.</p>
	<video hidden muted playsinline></video>
	<p role="status"></p><code hidden></code>
	<button type="button" data-confirm hidden></button>
	<button type="button" data-camera>Use camera</button>
	<label>Choose QR image<input type="file" accept="image/png,image/jpeg,image/webp"></label>
	<button type="button" class="scan" data-close>Cancel</button>`;
	const video = dialog.querySelector("video");
	const status = dialog.querySelector<HTMLElement>("[role=status]");
	const preview = dialog.querySelector("code");
	const accept = dialog.querySelector<HTMLButtonElement>("[data-confirm]");
	const camera = dialog.querySelector<HTMLButtonElement>("[data-camera]");
	const file = dialog.querySelector("input");
	const close = dialog.querySelector<HTMLButtonElement>("[data-close]");
	if (!video || !status || !preview || !accept || !camera || !file || !close)
		return;
	document.body.append(dialog);
	let version = 0;
	let stream: MediaStream | undefined;
	let timer = 0;
	const stop = () => {
		version++;
		clearTimeout(timer);
		for (const track of stream?.getTracks() ?? []) track.stop();
		stream = undefined;
		video.srcObject = null;
		video.hidden = true;
		camera.disabled = false;
		accept.hidden = true;
		accept.onclick = null;
		preview.hidden = true;
	};
	const dismiss = () => {
		stop();
		dialog.close();
	};
	close.onclick = dismiss;
	window.addEventListener("pagehide", dismiss);
	const visibility = () => {
		if (document.hidden && (stream || camera.disabled)) dismiss();
	};
	document.addEventListener("visibilitychange", visibility);
	dialog.onclose = () => {
		stop();
		window.removeEventListener("pagehide", dismiss);
		document.removeEventListener("visibilitychange", visibility);
		dialog.remove();
	};
	const review = (raw: string) => {
		stop();
		if (payment) {
			const pay = matchPayment(raw);
			const section = pay?.closest("section");
			if (!pay || !section) {
				status.textContent =
					"No matching open payment in this group. Check the code and request expiry.";
				return;
			}
			status.textContent = `${section.querySelector("h2")?.textContent} · ${section.querySelector("strong")?.textContent}. Check the recipient below.`;
			preview.textContent = pay.dataset.recipient ?? "";
			accept.textContent = "Review payment";
			accept.onclick = () => {
				if (matchPayment(raw) !== pay) {
					stop();
					status.textContent = "Request no longer available.";
					return;
				}
				dismiss();
				section.tabIndex = -1;
				section.focus({ preventScroll: true });
				section.scrollIntoView({ block: "center" });
			};
		} else {
			const address = raw.replace(/^solana:/, "");
			if (
				!isAddress(address) ||
				address === "11111111111111111111111111111111"
			) {
				status.textContent =
					"Scan a public Solana address without payment instructions.";
				return;
			}
			const input = trigger.form?.querySelector<HTMLInputElement>(
				'[name="wallet"],[name="recipient"]',
			);
			if (!input) return;
			status.textContent =
				input.name === "wallet"
					? "Check this mainnet address."
					: "Check this devnet recipient.";
			preview.textContent = address;
			accept.textContent = "Use address";
			accept.onclick = () => {
				input.value = address;
				dismiss();
				input.focus();
			};
		}
		preview.hidden = false;
		accept.hidden = false;
		accept.focus();
	};
	file.onchange = async () => {
		const image = file.files?.[0];
		if (!image) return;
		file.value = "";
		stop();
		const session = version;
		if (
			image.size > 5_000_000 ||
			!["image/png", "image/jpeg", "image/webp"].includes(image.type)
		) {
			status.textContent = "Choose a PNG, JPG or WebP up to 5 MB.";
			return;
		}
		status.textContent = "Reading image…";
		try {
			const bitmap = await createImageBitmap(image);
			try {
				if (session !== version || !dialog.open) return;
				const code = read(bitmap, bitmap.width, bitmap.height);
				if (code) review(code);
				else status.textContent = "No QR found. Try a clearer image.";
			} finally {
				bitmap.close();
			}
		} catch {
			if (session === version)
				status.textContent = "Could not read this image.";
		}
	};
	camera.onclick = async () => {
		stop();
		const session = version;
		camera.disabled = true;
		status.textContent = "Allow camera access to scan.";
		try {
			const live = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: { ideal: "environment" } },
				audio: false,
			});
			if (version !== session || !dialog.open || document.hidden) {
				for (const track of live.getTracks()) track.stop();
				return;
			}
			stream = live;
			video.srcObject = live;
			video.hidden = false;
			await video.play();
			if (session !== version) return;
			status.textContent = "Hold the QR code inside the frame.";
			const scan = () => {
				if (session !== version || !dialog.open) return;
				try {
					const code =
						video.readyState >= 2 &&
						read(video, video.videoWidth, video.videoHeight);
					if (code) return review(code);
					timer = window.setTimeout(scan, 260);
				} catch {
					stop();
					status.textContent = "Camera stopped. Try an image instead.";
				}
			};
			scan();
		} catch {
			if (session !== version) return;
			stop();
			status.textContent =
				"Camera unavailable. Allow access or choose a QR image.";
		}
	};
	dialog.showModal();
}
