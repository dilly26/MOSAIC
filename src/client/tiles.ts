export function draw(art: HTMLElement) {
	if (!CSS.supports("transform-style", "preserve-3d")) return;
	const world = document.createElement("div");
	world.className = "world";
	const pct = art.dataset.progress;
	for (let i = 0; i < 25; i++) {
		const tile = document.createElement("div");
		tile.className = "tile";
		const x = (i % 5) - 2,
			y = Math.floor(i / 5) - 2;
		const lit = pct ? i < Math.floor(Number(pct) / 4) : (x + y + 4) % 3 !== 1;
		tile.style.transform =
			"translate3d(" +
			x * 1.92 +
			"em," +
			y * 1.92 +
			"em," +
			(lit ? 0.55 : 0) +
			"em)";
		tile.style.setProperty(
			"--tone",
			lit
				? pct || i % 4
					? "#42bba2"
					: "#ffc281"
				: pct
					? "#c9dbd8"
					: "#a799e9",
		);
		if (!pct) {
			tile.style.setProperty("--drift-x", `${x * 1.23}em`);
			tile.style.setProperty("--drift-y", `${y * 1.23}em`);
			tile.style.setProperty("--drift-z", `${1.25 + ((i * 7) % 9) * 0.43}em`);
			tile.style.setProperty(
				"--pitch",
				`${(i % 2 ? 1 : -1) * (26 + (i % 7) * 9)}deg`,
			);
			tile.style.setProperty(
				"--turn",
				`${(i % 2 ? 1 : -1) * (38 + (i % 5) * 12)}deg`,
			);
			tile.style.setProperty(
				"--delay",
				`${(Math.abs(x) + Math.abs(y)) * 90}ms`,
			);
			tile.style.setProperty(
				"--tone",
				["#62e9c4", "#c7abff", "#ffb0a1", "#5aa9f7", "#fee09d"][
					(i + Math.floor(i / 5) * 2) % 5
				],
			);
		}
		const cube = document.createElement("div");
		cube.className = "cube";
		for (const rotation of [
			"rotateX(90deg)",
			"rotateY(90deg)",
			"rotateY(-90deg)",
			"rotateX(-90deg)",
			"rotateX(0deg)",
			"rotateX(180deg)",
		]) {
			const face = document.createElement("b");
			face.style.transform = rotation + " translateZ(.89em)";
			cube.append(face);
		}
		tile.append(cube);
		world.append(tile);
	}
	art.replaceChildren(world);
}
