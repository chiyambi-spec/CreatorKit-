import { libraryView, libraryBind } from './library.js';
import { historyView, historyBind } from './history.js';

export const pageViews = { library: libraryView, history: historyView };
const binders = { library: libraryBind, history: historyBind };
export function pageBind(id, render) { if (binders[id]) binders[id](render); }
