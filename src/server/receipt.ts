import sharp from "sharp";
import { check, InputError } from "../lib/money.ts";
export async function receipt(file: File) {
	check(file.size <= 2000000, "Choose a picture under 2 MB.");
	try {
		const bytes = Buffer.from(await file.arrayBuffer());
		check(
			bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ||
				bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
		);
		const image = sharp(bytes, {
			limitInputPixels: 16000000,
			failOn: "warning",
		});
		const clean = await image
			.rotate()
			.resize({
				width: 1600,
				height: 1600,
				fit: "inside",
				withoutEnlargement: true,
			})
			.jpeg({ quality: 85 })
			.toBuffer();
		check(clean.length <= 2000000);
		return clean;
	} catch {
		throw new InputError("Choose a valid JPEG or PNG under 16 megapixels.");
	}
}
