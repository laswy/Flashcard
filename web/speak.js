// Đọc một từ bằng giọng tiếng Anh có sẵn trong máy
function speak(word) {
  if (!("speechSynthesis" in window)) return false;
  const line = new SpeechSynthesisUtterance(word), voices = speechSynthesis.getVoices();
  const like = lang => voices.find(v => v.lang.replace("_", "-") === lang && v.default) ?? voices.find(v => v.lang.replace("_", "-") === lang);
  line.lang = "en-US";   // phiên âm trong danh sách là giọng Mỹ
  line.voice = like("en-US") ?? like("en-GB") ?? null;
  line.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(line);
  return true;
}
if ("speechSynthesis" in window) speechSynthesis.getVoices();   // gọi trước để trình duyệt nạp danh sách giọng
