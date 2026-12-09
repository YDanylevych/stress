import { describe, expect, it } from "vitest";
import rules from "../../firestore.rules?raw";
import { FRAMES, THEMES } from "./shop";
import { OUTFITS } from "./outfits";

// Cene v firestore.rules (funkcija shopPrices) morajo ostati enake kot v trgovini
function rulePrices(): Record<string, number> {
	const body = /function shopPrices\(\) \{\s*return \{([^}]*)\};/.exec(
		rules,
	)?.[1];
	if (!body) throw new Error("shopPrices() not found in firestore.rules");
	return Object.fromEntries(
		[...body.matchAll(/'([\w-]+)':\s*(\d+)/g)].map((match) => [
			match[1],
			Number(match[2]),
		]),
	);
}

describe("shop prices in Firestore rules", () => {
	it("match every paid item in the shop", () => {
		const paid = [...THEMES, ...FRAMES, ...OUTFITS].filter(
			(item) => item.price > 0,
		);
		expect(rulePrices()).toEqual(
			Object.fromEntries(paid.map((item) => [item.id, item.price])),
		);
	});
});
