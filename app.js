const fileInput = document.getElementById("fileInput");
const statusBox = document.getElementById("status");
const gallery = document.getElementById("gallery");
const refreshBtn = document.getElementById("refreshBtn");
const cardTemplate = document.getElementById("cardTemplate");

init();

function init() {
  fileInput.addEventListener("change", onFileSelect);
  refreshBtn.addEventListener("click", loadImages);
  loadImages();
}

async function onFileSelect(event) {
  const files = [...(event.target.files || [])];
  if (!files.length) {
    return;
  }

  setStatus("正在上传图片...", false);
  let success = 0;

  for (const file of files) {
    try {
      if (!file.type.startsWith("image/")) {
        throw new Error(`文件 ${file.name} 不是图片`);
      }

      const dataUrl = await fileToDataUrl(file);
      await uploadImage({
        name: file.name,
        type: file.type,
        dataUrl
      });
      success += 1;
    } catch (error) {
      setStatus(error.message, true);
    }
  }

  fileInput.value = "";
  await loadImages();
  setStatus(`上传完成：成功 ${success}/${files.length}`, false);
}

async function uploadImage(payload) {
  const response = await fetch("/.netlify/functions/upload-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "上传失败");
  }
}

async function loadImages() {
  setStatus("正在读取云端图片...", false);
  const response = await fetch("/.netlify/functions/list-images");
  const result = await response.json();

  if (!response.ok) {
    setStatus(result.error || "读取失败", true);
    return;
  }

  renderGallery(result.images || []);
  setStatus(`已加载 ${result.images.length} 张图片`, false);
}

function renderGallery(images) {
  gallery.innerHTML = "";
  images.forEach((image, index) => {
    const fragment = cardTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".card");
    const cardImage = fragment.querySelector(".card-image");
    const cardName = fragment.querySelector(".card-name");
    const cardTime = fragment.querySelector(".card-time");

    card.style.animationDelay = `${Math.min(index * 0.06, 0.6)}s`;
    cardImage.src = image.dataUrl;
    cardImage.alt = image.name || "用户上传图片";
    cardName.textContent = image.name || "未命名图片";
    cardTime.textContent = formatDate(image.uploadedAt);

    gallery.appendChild(fragment);
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`读取文件失败: ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function setStatus(message, isError) {
  statusBox.textContent = message;
  statusBox.style.color = isError ? "#fca5a5" : "#bfdbfe";
}

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}
