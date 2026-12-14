import { decimal, InputError, split, units } from "../lib/money.ts";

export function previewShares(
	amount: string,
	mode: string,
	values: Record<string, string>,
	currency: string,
) {
	if (!amount) return { message: "Enter the amount to preview each share." };
	try {
		const total = units(amount);
		if (mode !== "equal" && Object.values(values).some((value) => !value)) {
			return {
				message:
					mode === "percent"
						? "Enter a percentage for each selected person."
						: `Enter a ${currency} amount for each selected person.`,
			};
		}
		const shares = split(total, mode, values);
		return {
			message: `Split preview · ${currency} ${decimal(total)}`,
			shares: Object.fromEntries(
				Object.entries(shares).map(([id, n]) => [
					id,
					`${currency} ${decimal(BigInt(n))}`,
				]),
			),
		};
	} catch (err) {
		if (!(err instanceof InputError)) throw err;
		return { message: err.message };
	}
}

export function setupSplitPreview() {
	const output = document.querySelector<HTMLElement>("[data-split-preview]");
	const form = output?.closest("form");
	const currency = output?.dataset.currency;
	const mode = form?.querySelector<HTMLSelectElement>("select[name=mode]");
	const amount = form?.querySelector<HTMLInputElement>("input[name=amount]");
	if (!output || !form || !mode || !amount || !currency) return;
	const members = Array.from(
		form.querySelectorAll<HTMLInputElement>("[data-share]"),
	).map((input) => {
		const checkbox = form.elements.namedItem(`use${input.name}`);
		if (!(checkbox instanceof HTMLInputElement))
			throw Error("Missing participant");
		return {
			input,
			checkbox,
			name: checkbox.labels?.[0]?.textContent?.trim() || "Member",
			drafts: new Map<string, string>(),
		};
	});
	let previousMode = mode.value;
	const update = () => {
		const values: Record<string, string> = {};
		for (const { input, checkbox, drafts } of members) {
			if (mode.value !== previousMode) {
				drafts.set(previousMode, input.value);
				input.value = drafts.get(mode.value) ?? "";
			}
			const equal = mode.value === "equal";
			input.disabled = equal || !checkbox.checked;
			input.required = !input.disabled;
			if (input.parentElement) input.parentElement.hidden = equal;
			input.placeholder = mode.value === "percent" ? "%" : currency;
			if (checkbox.checked) values[input.name] = input.value;
		}
		previousMode = mode.value;
		if (!amount.value) {
			mode.setCustomValidity("");
			output.replaceChildren();
			return;
		}
		const { message, shares } = previewShares(
			amount.value,
			mode.value,
			values,
			currency,
		);
		mode.setCustomValidity(shares || !amount.value ? "" : message);
		const content = document.createDocumentFragment();
		const title = document.createElement(shares ? "strong" : "small");
		title.textContent = message;
		content.append(title);
		if (shares) {
			for (const { name, input, checkbox } of members) {
				if (!checkbox.checked) continue;
				const row = document.createElement("div");
				row.className = "row";
				const value = document.createElement("strong");
				value.textContent = shares[input.name];
				row.append(name, value);
				content.append(row);
			}
		}
		output.replaceChildren(content);
	};
	form.addEventListener("input", (e) => {
		if (
			e.target === mode ||
			e.target === amount ||
			members.some((m) => m.input === e.target || m.checkbox === e.target)
		)
			update();
	});
	update();
}
