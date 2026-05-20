const API_ROOT = "https://bible-api.com";

const bibleBooks = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  { label: "Psalms", value: "Psalm" },
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
];

const dailyReadings = [
  { ref: "Psalm 23", fallback: "The Lord is my shepherd; I shall not want." },
  { ref: "Matthew 6:9-13", fallback: "After this manner therefore pray ye: Our Father which art in heaven, Hallowed be thy name." },
  { ref: "John 3:16", fallback: "For God so loved the world, that he gave his only begotten Son..." },
  { ref: "Romans 8:28", fallback: "And we know that all things work together for good to them that love God." },
  { ref: "Isaiah 40:31", fallback: "They that wait upon the Lord shall renew their strength." },
  { ref: "Proverbs 3:5-6", fallback: "Trust in the Lord with all thine heart; and lean not unto thine own understanding." },
  { ref: "Philippians 4:6-7", fallback: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God." },
];

const form = document.querySelector("#verse-form");
const bookInput = document.querySelector("#book");
const chapterInput = document.querySelector("#chapter");
const verseInput = document.querySelector("#verse");
const resultTitle = document.querySelector("#result-title");
const resultText = document.querySelector("#result-text");
const dailyTitle = document.querySelector("#daily-title");
const dailyText = document.querySelector("#daily-text");
const statusLine = document.querySelector("#status");
const copyButton = document.querySelector("#copy-result");
const refreshDailyButton = document.querySelector("#refresh-daily");
const resultCard = resultText.closest(".reading-card");
const dailyCard = dailyText.closest(".reading-card");

let lastResult = "";

function populateBookDropdown() {
  bibleBooks.forEach((entry) => {
    const book = typeof entry === "string" ? { label: entry, value: entry } : entry;
    const option = document.createElement("option");
    option.value = book.value;
    option.textContent = book.label;
    bookInput.append(option);
  });

  bookInput.value = "John";
}

function getDailyIndex(offset = 0) {
  const now = new Date();
  const seed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate() + offset;
  return seed % dailyReadings.length;
}

function buildReference() {
  const book = bookInput.value.trim();
  const chapter = chapterInput.value.trim();
  const verse = verseInput.value.trim();

  if (!book || !chapter) {
    return "";
  }

  return verse ? `${book} ${chapter}:${verse}` : `${book} ${chapter}`;
}

function setLoading(card, isLoading) {
  card.classList.toggle("is-loading", isLoading);
}

async function fetchPassage(reference) {
  const url = `${API_ROOT}/${encodeURIComponent(reference)}?translation=kjv`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Passage was not found.");
  }

  const passage = await response.json();
  return {
    reference: passage.reference || reference,
    text: (passage.text || "").replace(/\s+/g, " ").trim(),
  };
}

function showResult(reference, text) {
  resultTitle.textContent = reference;
  resultText.textContent = text;
  lastResult = `${reference}\n${text}`;
}

async function loadPassage(reference) {
  setLoading(resultCard, true);
  statusLine.textContent = "Searching...";

  try {
    const passage = await fetchPassage(reference);
    showResult(passage.reference, passage.text);
    statusLine.textContent = "Loaded from King James Version.";
  } catch (error) {
    showResult(reference, "Sorry, I could not find that passage. Check the book name, chapter, and verse, then try again.");
    statusLine.textContent = "Tip: try formats like John 3:16, Psalm 23, or Matthew 5:3-10.";
  } finally {
    setLoading(resultCard, false);
  }
}

async function loadDailyReading(offset = 0) {
  const reading = dailyReadings[getDailyIndex(offset)];
  setLoading(dailyCard, true);
  dailyTitle.textContent = reading.ref;

  try {
    const passage = await fetchPassage(reading.ref);
    dailyTitle.textContent = passage.reference;
    dailyText.textContent = passage.text;
  } catch (error) {
    dailyText.textContent = reading.fallback;
  } finally {
    setLoading(dailyCard, false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const reference = buildReference();

  if (reference) {
    loadPassage(reference);
  }
});

document.querySelectorAll("[data-ref]").forEach((button) => {
  button.addEventListener("click", () => {
    const reference = button.dataset.ref;
    const match = reference.match(/^(.+?)\s+(\d+)(?::(.+))?$/);

    if (match) {
      bookInput.value = match[1];
      chapterInput.value = match[2];
      verseInput.value = match[3] || "";
    }

    loadPassage(reference);
  });
});

copyButton.addEventListener("click", async () => {
  if (!lastResult) {
    statusLine.textContent = "Load a verse first, then copy it.";
    return;
  }

  try {
    await navigator.clipboard.writeText(lastResult);
    statusLine.textContent = "Copied to clipboard.";
  } catch (error) {
    statusLine.textContent = "Copy was blocked by the browser.";
  }
});

refreshDailyButton.addEventListener("click", () => {
  const offset = Math.floor(Math.random() * dailyReadings.length);
  loadDailyReading(offset);
});

loadDailyReading();
populateBookDropdown();
loadPassage("John 3:16");
