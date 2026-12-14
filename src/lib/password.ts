export const passwordPattern = String.raw`(?=.*\p{Lu})(?=.*\p{Ll})(?=.*[\p{P}\p{S}]).{12,128}`;
export const passwordHelp =
	"Use 12–128 characters with at least one uppercase letter, one lowercase letter and one special character.";
const policy = new RegExp(`^${passwordPattern}$`, "u");
export const validNewPassword = policy.test.bind(policy);
