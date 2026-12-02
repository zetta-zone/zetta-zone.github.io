/* Existing Test 3 only. Read-only defaults; never write browser storage. */
(()=>{'use strict';const p=V4_PROJECTS.find(p=>p.id==='hashgarden-test-03');if(!p)return;
const fields=window.V5PublishedWorkspace.common()['hashgarden-test-03']?.fields;if(!fields)return;
Object.assign(p,structuredClone(fields));
// Render the PDF's /10 scale without changing the editor's existing /5 data contract.
const original=V5ProjectVisual.compactRatings;V5ProjectVisual.compactRatings=function(project){const html=original(project);if(project.id!==p.id)return html;const e=document.createElement('div');e.innerHTML=html;const score=e.querySelector('.compact-ratings>div:last-child strong');if(score)score.textContent=(project.editorial.overall*2).toFixed(1).replace('.',',')+'/10';return e.innerHTML};
})();
