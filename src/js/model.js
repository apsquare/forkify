import { async } from 'regenerator-runtime';
import { API_URL, RES_PER_PAGE, KEY } from './config';
// import { getJSON, sendJSON } from './helpers';
import { AJAX } from './helpers';

import recipieView from './views/recipeView';
import { search } from 'core-js/./es/symbol';

export const state = {
  recipe: {},
  search: {
    query: '',
    results: [],
    page: 1,
    resultsPerPage: RES_PER_PAGE,
  },
  bookMark: [],
};

const createRecipeObject = function (data) {
  const { recipe } = data.data;
  return {
    //Creating a new recipe object from the original data
    id: recipe.id,
    title: recipe.title,
    publisher: recipe.publisher,
    sourceUrl: recipe.source_url,
    imgUrl: recipe.image_url,
    servings: recipe.servings,
    cookinTime: recipe.cooking_time,
    ingredients: recipe.ingredients,
    ...(recipe.key && { key: recipe.key }),
  };
};

export const loadRecipie = async function (id) {
  try {
    const data = await AJAX(`${API_URL}${id}?key=${KEY}`);
    state.recipe = createRecipeObject(data);

    const { recipe } = data.data;

    if (state.bookMark.some(bookmark => bookmark.id === id)) {
      state.recipe.bookMarked = true;
    } else {
      state.recipe.bookMarked = false;
    }

    console.log(state.recipe);
  } catch (err) {
    //Temporary error handlings
    console.error(`${err} 💥💥💥`);
    throw err;
  }
};

//Search functionalities
export const loadSearchResults = async function (query) {
  try {
    state.search.query = query;
    const data = await AJAX(`${API_URL}?search=${query}&key=${KEY}`);

    state.search.results = data.data.recipes.map(rec => {
      return {
        id: rec.id,
        title: rec.title,
        publisher: rec.publisher,
        imgUrl: rec.image_url,
        ...(rec.key && { key: rec.key }),
      };
    });

    state.search.page = 1;
  } catch (err) {
    console.error(`${err} 💥💥💥`);
    throw err;
  }
};

export const getSearchResultsPage = function (page = state.search.page) {
  state.search.page = page;
  const start = (page - 1) * state.search.resultsPerPage;
  const end = page * state.search.resultsPerPage;

  return state.search.results.slice(start, end);
};

loadSearchResults();

//Updating the servings
export const updateServings = function (newServings) {
  state.recipe.ingredients.forEach(ing => {
    ing.quantity = (ing.quantity * newServings) / state.recipe.servings;
  });

  state.recipe.cookinTime = Math.ceil(
    (state.recipe.cookinTime * newServings) / state.recipe.servings
  );

  state.recipe.servings = newServings;
};

const persistBookMarks = function () {
  localStorage.setItem('bookmarks', JSON.stringify(state.bookMark));
};

export const addBookMark = function (recipe) {
  //add Bookmark
  state.bookMark.push(recipe);

  //mark the current recipe as bookmark
  if (recipe.id === state.recipe.id) {
    state.recipe.bookMarked = true;
  }

  persistBookMarks();
};

export const deleteBookMark = function (id) {
  //remove bookmark from the array
  const index = state.bookMark.findIndex(el => el.id === id);
  state.bookMark.splice(index, 1);

  //mark as not a bookmark
  if (id === state.recipe.id) {
    state.recipe.bookMarked = false;
  }
  persistBookMarks();
};

const init = function () {
  const storage = localStorage.getItem('bookmarks');
  if (storage) state.bookMark = JSON.parse(storage);
};

init();

// //Only for development
// const clearBookMarks = function () {
//   localStorage.clear('bookmarks');
// };
// // clearBookMarks();

/**
 *
 * @param {this } newRecipe
 */
export const uploadRecipe = async function (newRecipe) {
  try {
    const ingredients = Object.entries(newRecipe)
      .filter(entry => entry[0].startsWith('ingredient') && entry[1] !== '')
      .map(ing => {
        const ingArr = ing[1].split(',').map(el => el.trim());
        if (ingArr.length !== 3)
          throw new Error(
            'Wrong ingredient format !!! Please enter the correct format :)'
          );
        const [quantity, unit, description] = ingArr;
        return { quantity: quantity ? +quantity : null, unit, description };
      });

    const recipe = {
      title: newRecipe.title,
      source_url: newRecipe.sourceUrl,
      image_url: newRecipe.image,
      publisher: newRecipe.publisher,
      cooking_time: +newRecipe.cookingTime || 1,
      servings: +newRecipe.servings,
      ingredients,
    };

    const data = await AJAX(`${API_URL}?key=${KEY}`, recipe);
    state.recipe = createRecipeObject(data);
    addBookMark(state.recipe);
  } catch (err) {
    throw err;
  }
};
