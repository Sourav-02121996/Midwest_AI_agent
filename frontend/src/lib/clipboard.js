import { toast } from "sonner";

export async function copyToClipboard(text, successMsg = "Copied") {
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            toast.success(successMsg);
            return true;
        }
        throw new Error("clipboard API unavailable");
    } catch (_) {
        try {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.left = "-9999px";
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            const ok = document.execCommand("copy");
            document.body.removeChild(ta);
            if (ok) {
                toast.success(successMsg);
                return true;
            }
            throw new Error("execCommand failed");
        } catch (__) {
            toast.error("Copy not available in this browser — select and copy manually.");
            return false;
        }
    }
}
