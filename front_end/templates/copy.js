// Copy the template exactly as the page shows it, as plain text.
(() => {
  const sheet = document.getElementById("jdContentText");
  const toast = document.getElementById("copyToast");
  if (!sheet || !toast) return;
  const clean = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const templateText = () => {
    let text = "";
    sheet.querySelectorAll("h2, h3, p, ul").forEach((node) => {
      if (/^H/.test(node.tagName)) text += "\n" + clean(node) + "\n";
      else if (node.tagName === "UL") text += [...node.children].map((item) => "- " + clean(item)).join("\n") + "\n";
      else text += clean(node) + "\n";
    });
    return text.trim();
  };

  let timer;
  const say = (message) => {
    clearTimeout(timer);
    toast.textContent = message;
    toast.classList.add("visible");
    timer = setTimeout(() => toast.classList.remove("visible"), 3000);
  };
  ["copyTemplateBtn", "copyTemplateBtn2"].forEach((id) => {
    const button = document.getElementById(id);
    if (!button) return;
    const label = document.createElement("span");
    const words = button.textContent.trim();
    [...button.childNodes].filter((node) => node.nodeType === 3).forEach((node) => node.remove());
    label.textContent = words;
    button.append(label);
    let reset;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(templateText());
        clearTimeout(reset);
        button.style.minWidth = button.offsetWidth + "px";
        button.classList.add("is-copied");
        label.textContent = "Copied";
        reset = setTimeout(() => {
          button.classList.remove("is-copied");
          label.textContent = words;
          button.style.minWidth = "";
        }, 2000);
        say("Template copied to clipboard");
      } catch {
        say("Could not copy. Select the text and copy it.");
      }
    });
  });
})();
