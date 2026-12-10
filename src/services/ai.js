const API_URLS = {
  toonme: "https://prexzyapis.com/ai/toonme",
  chatproImage: "https://prexzyapis.com/ai/chatpro-image",
  gemini: "https://prexzyapis.com/ai/gemini",
  mistral: "https://prexzyapis.com/ai/mistral-large-4-1t-a52b",
  askgpt: "https://prexzyapis.com/ai/askgpt5",
};

function getResponseValue(value, type) {
  if (typeof value === "string" && value.trim()) {
    const text = value.trim();
    if (type === "image") {
      const match = text.match(/https?:\/\/\S+|data:image\/\S+/i);
      return match ? match[0].replace(/[)"']+$/, "") : null;
    }
    return text;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const result = getResponseValue(item, type);
      if (result) return result;
    }
    return null;
  }

  if (value && typeof value === "object") {
    const keys =
      type === "image"
        ? ["image", "imageUrl", "image_url", "url", "output", "result", "data"]
        : ["text", "response", "answer", "content", "result", "output", "data"];

    for (const key of keys) {
      if (key in value) {
        const result = getResponseValue(value[key], type);
        if (result) return result;
      }
    }
  }
  return null;
}

function getApiFailure(value) {
  if (!value || typeof value !== "object") return "";
  if (value.status === false || Number(value.statusCode) >= 400) {
    return value.message || "The API reported an unsuccessful request.";
  }

  const responseText = typeof value.response === "string" ? value.response : "";
  if (/apolog(?:y|ize)|technical difficulties|try again in a moment/i.test(responseText)) {
    return responseText;
  }
  return "";
}

async function requestApi(endpoint, params, type, method = "GET") {
  const url = new URL(endpoint);
  const options = { headers: { Accept: "application/json" } };

  if (method === "POST") {
    options.method = "POST";
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(params);
  } else {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url, options);
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  let result = body;
  try {
    result = JSON.parse(body);
  } catch {
    
  }

  const apiFailure = getApiFailure(result);
  if (apiFailure) throw new Error(apiFailure);

  const value = getResponseValue(result, type);
  if (!value) throw new Error("The API returned no usable result.");
  return value;
}

async function requestWithFallback(primary, fallback, getParams, type, method = "GET") {
  try {
    return {
      value: await requestApi(primary.url, getParams(primary.name), type, method),
      provider: primary.name,
    };
  } catch (primaryError) {
    try {
      return {
        value: await requestApi(fallback.url, getParams(fallback.name), type, method),
        provider: fallback.name,
      };
    } catch (fallbackError) {
      throw new Error(
        `${primary.name} failed: ${primaryError.message}. ${fallback.name} failed: ${fallbackError.message}.`,
        { cause: fallbackError },
      );
    }
  }
}

async function optimizeImage(file) {
  const image = await createImageBitmap(file);
  const maxDimension = 1024;
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const needsOptimization =
    scale < 1 || file.size > 750 * 1024;

  if (!needsOptimization) {
    image.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    image.close();
    throw new Error("Could not prepare the uploaded image.");
  }

  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const optimizedImage = await new Promise((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.78);
  });
  if (!optimizedImage) {
    throw new Error("Could not prepare the uploaded image.");
  }
  return optimizedImage;
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export function generateImage(prompt) {
  return requestWithFallback(
    { name: "ToonMe", url: API_URLS.toonme },
    { name: "ChatPro Image", url: API_URLS.chatproImage },
    () => ({ prompt }),
    "image",
  );
}

export function generateText(prompt) {
  return requestWithFallback(
    { name: "AskGPT", url: API_URLS.askgpt },
    { name: "Gemini", url: API_URLS.gemini },
    () => ({ prompt }),
    "text",
  );
}

export async function describeUploadedImage(prompt, file) {
  const optimizedImage = await optimizeImage(file);
  const image = await readImageAsDataUrl(optimizedImage);
  return requestWithFallback(
    { name: "Mistral", url: API_URLS.mistral },
    { name: "AskGPT", url: API_URLS.askgpt },
    (provider) =>
      provider === "Mistral" ? { text: prompt, image } : { prompt, media: image },
    "text",
    "POST",
  );
}
