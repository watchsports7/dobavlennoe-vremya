import {issueEditorRecovery} from './editor-recovery.mjs';
const token=issueEditorRecovery();
console.log('Open this private link within 10 minutes. Do not share it or send screenshots of it.');
console.log('https://90plus.ru/login.html#recover='+token);
