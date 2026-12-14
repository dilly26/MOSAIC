import { isIP } from "node:net";
import { check } from "../lib/money.ts";

function canonical(ip: string) {
	check(isIP(ip) && !ip.includes("%"), "Expected one IP address.");
	if (ip.startsWith("::ffff:") && isIP(ip.slice(7)) === 4) return ip.slice(7);
	return isIP(ip) === 6
		? new URL("http://[" + ip + "]").hostname.slice(1, -1)
		: ip;
}

export function addressResolver(proxy = "") {
	const trusted = proxy && canonical(proxy);
	return (
		peer: string | undefined,
		forwarded: string | string[] | undefined,
	) => {
		const direct = peer ? canonical(peer) : "local";
		if (!trusted || trusted !== direct) return direct;
		check(typeof forwarded === "string", "Expected a proxy client address.");
		return canonical(forwarded);
	};
}
