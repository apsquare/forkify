import View from './view';
import previewView from './previewView.js';
import icons from 'url:../../img/icons.svg';

class resultView extends View {
  _parentElement = document.querySelector('.results');

  _errorMessage = 'Recipe Not Available !!! Please Try Somthing Else !!!';
  _message = '';

  _generateMarkup() {
    return this._data
      .map(bookMark => previewView.render(bookMark, false))
      .join('');
  }
}

export default new resultView();
