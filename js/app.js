const app = document.querySelector("#app");
const backButton = document.querySelector("#back-button");
const restartButton = document.querySelector("#restart-button");
const summary = document.querySelector("#selection-summary");
const dialog = document.querySelector("#recipe-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-content");

const state = { step: 1, carbs: null, proteins: null, vegetables: null, recipes: [] };

function uniqueSorted(values) {
  return [...new Set(values.filter((value) => typeof value === "string" && value.trim()).map((value) => value.trim()))]
	.sort((a, b) => a.localeCompare(b, "de", { sensitivity: "base" }));
}

function recipeIsValid(recipe) {
  return recipe && typeof recipe === "object"
	&& typeof recipe.id === "string"
	&& typeof recipe.title === "string"
	&& Array.isArray(recipe.carbs) && recipe.carbs.length
	&& Array.isArray(recipe.proteins) && recipe.proteins.length
	&& Array.isArray(recipe.vegetables) && recipe.vegetables.length
	&& typeof recipe.file === "string"
	&& (recipe.fileType === "pdf" || recipe.fileType === "txt");
}

async function loadRecipes() {
  try {
	const response = await fetch("data/recipes.json", { cache: "no-store" });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	const data = await response.json();
	if (!data || !Array.isArray(data.recipes)) throw new Error("Die Datei enthält keine Rezeptliste.");

	state.recipes = data.recipes.filter(recipeIsValid);
	if (state.recipes.length === 0) {
	  renderEmptyData();
	  return;
	}
	renderStep();
  } catch (error) {
	console.error(error);
	renderLoadError();
  }
}

function valuesInCategory(category) {
  return uniqueSorted(state.recipes.flatMap((recipe) => recipe[category]));
}

function recipesMatchingCarbs() {
  return state.recipes.filter((recipe) => recipe.carbs.includes(state.carbs));
}

function recipesMatchingProtein() {
  return recipesMatchingCarbs().filter((recipe) => recipe.proteins.includes(state.proteins));
}

function recipesMatchingCurrentSelections() {
  return recipesMatchingProtein().filter((recipe) => recipe.vegetables.includes(state.vegetables));
}

function renderStep() {
  updateProgress();
  renderSummary();
  backButton.hidden = state.step === 1;
  restartButton.hidden = false;

  if (state.step === 1) {
	renderOptions("Welche Kohlenhydratquelle möchtest du verwenden?", valuesInCategory("carbs"), "carbs");
  } else if (state.step === 2) {
	const proteins = uniqueSorted(recipesMatchingCarbs().flatMap((recipe) => recipe.proteins));
	renderOptions("Welche Proteinquelle möchtest du verwenden?", proteins, "proteins");
  } else if (state.step === 3) {
	const vegetables = uniqueSorted(recipesMatchingProtein().flatMap((recipe) => recipe.vegetables));
	renderOptions("Welches Gemüse oder welche Beilage möchtest du verwenden?", vegetables, "vegetables");
  } else {
	renderResults();
  }
}

function renderOptions(question, options, category) {
  app.replaceChildren();

  const heading = document.createElement("h2");
  heading.className = "step-heading";
  heading.textContent = question;

  const note = document.createElement("p");
  note.className = "step-note";
  note.textContent = "Wähle eine Option aus:";

  const grid = document.createElement("div");
  grid.className = "option-grid";

  if (options.length === 0) {
	const message = document.createElement("p");
	message.className = "message error";
	message.textContent = "Für diese Auswahl gibt es keine passende Rezeptoption.";
	app.append(heading, note, message);
	return;
  }

  options.forEach((option) => {
	const button = document.createElement("button");
	button.type = "button";
	button.className = "option-button";
	button.textContent = option;
	button.addEventListener("click", () => selectOption(category, option));
	grid.append(button);
  });

  app.append(heading, note, grid);
}

function selectOption(category, value) {
  state[category] = value;
  if (category === "carbs") {
	state.proteins = null;
	state.vegetables = null;
  } else if (category === "proteins") {
	state.vegetables = null;
  }
  state.step += 1;
  renderStep();
  app.querySelector("button")?.focus();
}

function renderResults() {
  const matches = recipesMatchingCurrentSelections();
  updateProgress();
  renderSummary();
  backButton.hidden = false;

  app.replaceChildren();
  if (matches.length === 0) {
	app.innerHTML = '<div class="message"><h2>Keine passenden Rezepte</h2><p>Für diese Kombination wurde leider kein Rezept gefunden.</p></div>';
	return;
  }

  const header = document.createElement("div");
  header.className = "results-heading";
  const heading = document.createElement("h2");
  heading.textContent = "Passende Rezepte";
  const count = document.createElement("span");
  count.className = "recipe-count";
  count.textContent = `${matches.length} ${matches.length === 1 ? "Rezept gefunden" : "Rezepte gefunden"}`;
  header.append(heading, count);

  const list = document.createElement("div");
  list.className = "recipe-list";

  matches.slice().sort((a, b) => a.title.localeCompare(b.title, "de", { sensitivity: "base" })).forEach((recipe) => {
	const card = document.createElement("article");
	card.className = "recipe-card";

	const title = document.createElement("h3");
	title.textContent = recipe.title;

	if (typeof recipe.description === "string" && recipe.description.trim()) {
	  const description = document.createElement("p");
	  description.className = "recipe-description";
	  description.textContent = recipe.description;
	  card.append(title, description);
	} else {
	  card.append(title);
	}

	const categories = document.createElement("div");
	categories.className = "category-list";
	[state.carbs, state.proteins, state.vegetables].forEach((category) => {
	  const tag = document.createElement("span");
	  tag.textContent = category;
	  categories.append(tag);
	});
	card.append(categories);

	const actions = document.createElement("div");
	actions.className = "recipe-actions";
	const openButton = document.createElement("button");
	openButton.type = "button";
	openButton.className = "recipe-link";
	openButton.textContent = "Rezept öffnen";
	openButton.addEventListener("click", () => openRecipe(recipe));

	const directLink = document.createElement("a");
	directLink.className = "recipe-link";
	directLink.textContent = recipe.fileType === "pdf" ? "PDF öffnen" : "TXT öffnen";
	directLink.href = getRecipeUrl(recipe.file);
	directLink.target = "_blank";
	directLink.rel = "noopener";

	actions.append(openButton, directLink);
	card.append(actions);
	list.append(card);
  });

  app.append(header, list);
}

function updateProgress() {
  document.querySelectorAll(".progress-step").forEach((element) => {
	const step = Number(element.dataset.progress);
	element.classList.toggle("is-current", step === state.step);
	element.classList.toggle("is-complete", step < state.step);
  });
}

function renderSummary() {
  summary.replaceChildren();
  const selections = [
	["Kohlenhydrate", state.carbs],
	["Protein", state.proteins],
	["Gemüse", state.vegetables]
  ].filter(([, value]) => value);

  selections.forEach(([label, value]) => {
	const tag = document.createElement("span");
	tag.className = "selection-tag";
	tag.textContent = `${label}: ${value}`;
	summary.append(tag);
  });
  summary.hidden = selections.length === 0;
}

function restart() {
  state.step = 1;
  state.carbs = null;
  state.proteins = null;
  state.vegetables = null;
  renderStep();
  app.querySelector("button")?.focus();
}

function goBack() {
  if (state.step === 4) {
	state.step = 3;
	state.vegetables = null;
  } else if (state.step === 3) {
	state.step = 2;
	state.vegetables = null;
	state.proteins = null;
  } else if (state.step === 2) {
	state.step = 1;
	state.carbs = null;
	state.proteins = null;
	state.vegetables = null;
  }
  renderStep();
}

function getRecipeUrl(filePath) {
  return new URL(filePath, document.baseURI).href;
}

async function openRecipe(recipe) {
  dialogTitle.textContent = recipe.title;
  dialogContent.replaceChildren();
  dialogContent.textContent = "Rezept wird geladen…";

  if (typeof dialog.showModal === "function") {
	dialog.showModal();
  } else {
	dialog.setAttribute("open", "");
  }

  const url = getRecipeUrl(recipe.file);
  if (recipe.fileType === "pdf") {
	renderPdf(url);
  } else {
	await renderTxt(url);
  }
}

function renderPdf(url) {
  dialogContent.replaceChildren();
  const actions = document.createElement("div");
  actions.className = "dialog-actions";
  const link = document.createElement("a");
  link.className = "recipe-link";
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Original-PDF öffnen oder herunterladen";
  actions.append(link);

  const frame = document.createElement("iframe");
  frame.className = "pdf-frame";
  frame.src = url;
  frame.title = "PDF-Rezept";
  dialogContent.append(actions, frame);
}

async function renderTxt(url) {
  try {
	const response = await fetch(url, { cache: "no-store" });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	const text = await response.text();

	dialogContent.replaceChildren();
	const actions = document.createElement("div");
	actions.className = "dialog-actions";
	const link = document.createElement("a");
	link.className = "recipe-link";
	link.href = url;
	link.target = "_blank";
	link.rel = "noopener";
	link.textContent = "Original-TXT öffnen oder herunterladen";
	actions.append(link);

	const content = document.createElement("div");
	content.className = "txt-content";
	content.textContent = text;
	dialogContent.append(actions, content);
  } catch (error) {
	console.error(error);
	dialogContent.replaceChildren();
	const message = document.createElement("p");
	message.className = "error";
	message.textContent = "Diese Rezeptdatei konnte nicht geladen werden. Bitte prüfe, ob die Datei vorhanden ist.";
	dialogContent.append(message);
  }
}

function renderLoadError() {
  summary.hidden = true;
  backButton.hidden = true;
  restartButton.hidden = true;
  app.innerHTML = '<div class="message"><h2>Rezepte konnten nicht geladen werden</h2><p>Bitte öffne die Seite über einen Webserver und prüfe, ob die Datei <strong>data/recipes.json</strong> vorhanden und gültig ist.</p></div>';
}

function renderEmptyData() {
  summary.hidden = true;
  backButton.hidden = true;
  restartButton.hidden = true;
  app.innerHTML = '<div class="message"><h2>Noch keine Rezepte vorhanden</h2><p>Die Rezeptliste enthält aktuell keine verwendbaren Einträge.</p></div>';
}

backButton.addEventListener("click", goBack);
restartButton.addEventListener("click", restart);
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

loadRecipes();
