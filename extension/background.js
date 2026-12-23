chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  fetch("http://127.0.0.1:5000/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(msg)
  })
    .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(reply)
    .catch(e => reply({ error: e.message }));
  return true;
});
