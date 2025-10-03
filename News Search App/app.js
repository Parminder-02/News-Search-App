document.getElementById("pdf-upload").addEventListener("change", async (event) => {
  const files = event.target.files;
  if (!files.length) return;

  const formData = new FormData();
  for (let file of files) {
    formData.append("files", file);
  }

  const response = await fetch("http://127.0.0.1:5000/upload-multiple", {
    method: "POST",
    body: formData,
  });

  const data = await response.json();
  window.pdfFiles = data;

  // Show document info
  const docInfo = document.getElementById("doc-info");
  const docList = document.getElementById("doc-list");
  docList.innerHTML = "";
  docInfo.classList.remove("hidden");

  data.forEach(file => {
    const li = document.createElement("li");
    li.textContent = `${file.file_name} | Pages: ${file.pages.length}`;
    docList.appendChild(li);
  });
});

document.getElementById("search-btn").addEventListener("click", () => {
  const query = document.getElementById("query").value;
  const caseSensitive = document.getElementById("case-sensitive").checked;
  const wholeWord = document.getElementById("whole-word").checked;
  const resultList = document.getElementById("result-list");
  resultList.innerHTML = "";

  if (!query || !window.pdfFiles) {
    resultList.innerHTML = "<p class='placeholder'>Upload PDFs and enter a search query.</p>";
    return;
  }

  let regexFlags = caseSensitive ? "g" : "gi";
  let pattern = wholeWord ? `\\b${query}\\b` : query;
  let regex = new RegExp(pattern, regexFlags);

  let totalHits = 0;

  window.pdfFiles.forEach(file => {
    file.pages.forEach(page => {
      const matches = [...page.text.matchAll(regex)];
      if (matches.length > 0) {
        const div = document.createElement("div");
        div.className = "result-item";
        div.innerHTML = `<strong>${file.file_name} - Page ${page.page}</strong><br>` +
          page.text.replace(regex, (m) => `<mark>${m}</mark>`);
        
        // If image exists, show it
        if (page.image) {
          const img = document.createElement("img");
          img.src = "data:image/png;base64," + page.image;
          img.className = "page-image";
          div.appendChild(img);
        }

        resultList.appendChild(div);
        totalHits += matches.length;
      }
    });
  });

  if (totalHits === 0) {
    resultList.innerHTML = "<p class='placeholder'>No matches found.</p>";
  }
});
