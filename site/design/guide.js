for (const button of document.querySelectorAll(".snippet button")) {
    const code = button.closest(".snippet").querySelector("code");
    let reset;
    button.hidden = false;
    button.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(code.textContent);
            button.textContent = "Copied";
        } catch {
            const range = document.createRange();
            range.selectNodeContents(code);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            button.textContent = "Select & copy";
        }
        clearTimeout(reset);
        reset = setTimeout(() => { button.textContent = "Copy"; }, 2000);
    });
}

const status = document.querySelector("#copy-status");
for (const swatch of document.querySelectorAll(".swatches button")) {
    swatch.addEventListener("click", async () => {
        const value = `var(${swatch.textContent})`;
        try {
            await navigator.clipboard.writeText(value);
            status.textContent = `Copied ${value}`;
        } catch {
            status.textContent = value;
        }
    });
}
