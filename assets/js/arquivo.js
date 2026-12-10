// Pesquisa no arquivo: índice JSON no cliente, filtros por caderno, etiqueta, "cabe" e "faço já".
(function () {
  "use strict";
  var form = document.getElementById("search");
  if (!form) return;
  var status = document.getElementById("search-status");
  var results = document.getElementById("results");
  var root = form.getAttribute("data-index").replace(/api\/search\.json$/, "");
  var index = null;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function render() {
    if (!index) return;
    var q = norm(document.getElementById("q").value).split(/\s+/).filter(Boolean);
    var topic = document.getElementById("topic").value;
    var tag = norm(document.getElementById("tag").value.trim());
    var fit = document.getElementById("fit").checked;
    var bench = document.getElementById("bench").checked;
    var active = q.length || topic || tag || fit || bench;
    results.textContent = "";
    if (!active) { status.textContent = index.length + " notícias no índice."; return; }
    var hits = index.filter(function (it) {
      if (topic && it.topic !== topic) return false;
      if (tag && it.tags.map(norm).indexOf(tag) < 0) return false;
      if (fit && it.fit !== "cabe" && it.fit !== "cabe com quantização") return false;
      if (bench && it.bancada !== "faço já") return false;
      var hay = it._hay || (it._hay = norm(it.title + " " + it.summary + " " + it.tags.join(" ")));
      return q.every(function (w) { return hay.indexOf(w) >= 0; });
    }).slice(0, 200);
    status.textContent = hits.length + (hits.length === 200 ? "+" : "") + " resultados.";
    hits.forEach(function (it) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = it.url; a.rel = "noopener"; a.textContent = it.title;
      var meta = document.createElement("span");
      meta.className = "muted";
      var ed = document.createElement("a");
      ed.href = root + "edicoes/" + it.edition + "/index.html";
      ed.textContent = it.edition;
      meta.append(" — " + it.topic_label + " · ", ed);
      li.append(a, " ", meta);
      results.append(li);
    });
  }

  fetch(form.getAttribute("data-index"))
    .then(function (r) { return r.json(); })
    .then(function (data) { index = data.items; render(); })
    .catch(function () { status.textContent = "Não foi possível carregar o índice de pesquisa."; });
  form.addEventListener("input", render);
  form.addEventListener("submit", function (e) { e.preventDefault(); render(); });
})();
