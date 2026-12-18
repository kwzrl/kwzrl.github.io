import {paperURL} from '../shared/paper.js?v=final-r6';
await document.fonts.ready;
const sheet=document.querySelector('main');
sheet.style.setProperty('--paper',`url("${await paperURL({size:640,seed:12,tone:[238,233,220],mottle:.017,grain:.027,fibres:.65,specks:.25})}")`);
document.documentElement.dataset.ready='true';
