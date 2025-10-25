import View from './view.js';
import icons from 'url:../../img/icons.svg';
import previewView from './previewView.js';

class BookMarksView extends View {
  _parentElement = document.querySelector('.bookmarks__list');

  _errorMessage =
    'No bookmarks yet . Find a nice recipe for you and bookmark !!!';
  _message = '';

  addHandlerRender(handler) {
    window.addEventListener('load', handler);
  }

  _generateMarkup() {
    return this._data
      .map(bookMark => previewView.render(bookMark, false))
      .join('');
  }
}

export default new BookMarksView();
