import {
	address,
	blockhash,
	AccountRole,
	createTransactionMessage,
	setTransactionMessageFeePayer,
	setTransactionMessageLifetimeUsingBlockhash,
	appendTransactionMessageInstruction,
	compileTransaction,
	getTransactionEncoder,
} from "@solana/kit";
import { check, type Entry } from "../lib/money.ts";
import { validRequest } from "./chain.ts";
export function unsigned(
	e: Entry,
	sender: string,
	recent: string,
	height: bigint,
) {
	check(
		validRequest(e) &&
			e.details.reference !== sender &&
			sender !== "11111111111111111111111111111111" &&
			e.details.recipient !== sender &&
			Date.parse(e.details.expires) > Date.now(),
		"Check the recipient or request expiry.",
	);
	const payer = address(sender);
	const data = Buffer.alloc(12);
	data.writeUInt32LE(2);
	data.writeBigUInt64LE(BigInt(e.amount), 4);
	const msg = setTransactionMessageFeePayer(
		payer,
		createTransactionMessage({ version: "legacy" }),
	);
	const timed = setTransactionMessageLifetimeUsingBlockhash(
		{ blockhash: blockhash(recent), lastValidBlockHeight: height },
		msg,
	);
	const transaction = compileTransaction(
		appendTransactionMessageInstruction(
			{
				programAddress: address("11111111111111111111111111111111"),
				accounts: [
					{ address: payer, role: AccountRole.WRITABLE_SIGNER },
					{ address: address(e.details.recipient), role: AccountRole.WRITABLE },
					{ address: address(e.details.reference), role: AccountRole.READONLY },
				],
				data,
			},
			timed,
		),
	);
	return Buffer.from(getTransactionEncoder().encode(transaction));
}
