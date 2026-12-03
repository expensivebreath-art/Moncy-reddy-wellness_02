/* Move existing controls without replacing their handlers or saved data. */
document.addEventListener('DOMContentLoaded',()=>{
 const nav=document.getElementById('nav'),garden=nav.querySelector('[data-view="garden"]');
 const more=document.createElement('details');more.className='dashboard-more';
 const summary=document.createElement('summary');summary.textContent='More';more.append(summary);
 const group=document.createElement('div');group.className='more-options';more.append(group);
 let next=garden.nextElementSibling;while(next){const current=next;next=next.nextElementSibling;group.append(current);}nav.append(more);
 group.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false;});
 const home=document.getElementById('home'),welcome=home.querySelector('.welcome'),plant=document.getElementById('themeScene');
 const grid=document.createElement('div');grid.className='dashboard-grid';welcome.after(grid);
 const health=home.querySelector('.home-health'),mind=document.getElementById('stateOfMind');
 grid.append(health,plant,mind);
 const note=home.querySelector('#quickNote').closest('article');note.classList.add('dashboard-note');grid.append(note);
 const explore=document.createElement('details');explore.className='dashboard-explore';
 const title=document.createElement('summary');title.textContent='Explore your space';explore.append(title);
 const content=document.createElement('div');content.className='dashboard-explore-content';explore.append(content);
 for(const node of [...home.children])if(node!==welcome&&node!==grid&&node!==home.querySelector('.quick-actions'))content.append(node);
 home.append(explore);document.body.classList.add('dashboard-layout');
});
