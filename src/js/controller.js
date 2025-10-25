import * as model from './model.js';
import 'core-js/stable';
import 'regenerator-runtime/runtime';
import recipeView from './views/recipeView.js';
import searchView from './views/searchView.js';
import resultsView from './views/resultsView.js';
import paginationView from './views/paginationView.js';
import bookMarksView from './views/bookMarksView.js';
import addRecipeView from './views/addRecipeView.js';
import { MODAL_CLOSE_SEC } from './config.js';

const controlRecipe = async function () {
  try {
    const id = window.location.hash.slice(1);

    if (!id) {
      recipeView._parentElement.innerHTML = `<p style ="
    text-align: center; 
    font-size: 1.5rem; 
    color: #555; 
    margin-top: 2rem;
  "><strong>Please select a recipe from the list!</strong></p>`;
      return;
    }

    recipeView.renderSpinner();

    //Updating bookmarks view
    bookMarksView.update(model.state.bookMark);

    //Update resultsview to mark selected search results
    resultsView.update(model.getSearchResultsPage());

    //Loading recipie
    await model.loadRecipie(id);

    //Rendering  recipie
    recipeView.render(model.state.recipe);
  } catch (err) {
    recipeView.renderError();
  }
};

const controlSearchResults = async function () {
  try {
    //1) add search query
    const query = searchView.getQuery();
    if (!query) return;

    resultsView.renderSpinner(); //Show the spinner only if the query is present

    //2)Load search results
    await model.loadSearchResults(query);

    //Render search results
    resultsView.render(model.getSearchResultsPage());

    //Render the initial pagination result
    paginationView.render(model.state.search);
  } catch (err) {
    console.log(err);
  }
};
controlSearchResults();

const controlPagination = function (goToPage) {
  //Render New search results
  resultsView.render(model.getSearchResultsPage(goToPage));

  //Render the new pagination result
  paginationView.render(model.state.search);
};

const controlServings = function (newServings) {
  //Update the recipe servings(in state)
  model.updateServings(newServings);
  //Update the recipe view
  // recipeView.render(model.state.recipe);
  recipeView.update(model.state.recipe);
};

const controlAddBookMark = function () {
  //Add/Remove bookmarks
  if (!model.state.recipe.bookMarked) {
    model.addBookMark(model.state.recipe);
  } else {
    model.deleteBookMark(model.state.recipe.id);
  }

  //Update recipe view
  recipeView.update(model.state.recipe);

  //render bookmarks
  bookMarksView.render(model.state.bookMark);
};

const controlBookMarks = function () {
  bookMarksView.render(model.state.bookMark);
};

const controlAddRecipe = async function (newRecipe) {
  try {
    //Loading spinner
    addRecipeView.renderSpinner();

    //Upload the new recipe data
    await model.uploadRecipe(newRecipe);
    console.log(model.state.recipe);

    //Render recipe
    recipeView.render(model.state.recipe);

    //Success Message
    addRecipeView.renderMessage(addRecipeView._message);

    //Render bookmark view
    bookMarksView.render(model.state.bookMark);

    //Change id in url
    window.history.pushState(null, '', `#${model.state.recipe.id}`);

    //Close the form
    setTimeout(function () {
      addRecipeView.togglerWindow();
    }, MODAL_CLOSE_SEC * 1000);
  } catch (err) {
    console.error('💥', err);
    addRecipeView.renderError(err.message);
  }
};

//To activate the part that the event listener affected
const init = function () {
  bookMarksView.addHandlerRender(controlBookMarks);
  recipeView.addHandlerRender(controlRecipe);
  recipeView.addHandlerUpdateServings(controlServings);
  searchView.addHandlerSearch(controlSearchResults);
  recipeView.addHandlerAddBookMark(controlAddBookMark);
  paginationView.addHandlerClick(controlPagination); //Using the pulisher subscriber model
  addRecipeView._addHandlerUpload(controlAddRecipe);
};

init();
