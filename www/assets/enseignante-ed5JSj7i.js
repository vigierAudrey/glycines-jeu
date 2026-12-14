import{_ as e,a as t,i as n,n as r,o as i,r as a,s as o,t as s}from"./bilanClasse-k4mqOl5B.js";import{d as c,n as l,r as u,s as d,t as f}from"./echapper-DfnribbX.js";/* empty css                    */var p=e(),m=new Map([...p.residents.map(e=>[e.id,`${e.civilite} ${e.nom}`]),...p.personnel.map(e=>[e.id,e.joueur?`l'élève (AAGA)`:`${e.prenom} (${e.metier}, ${e.sigle})`])]),h=new Map(p.lieux.flatMap(e=>Object.values(e.zones)).map(e=>[e.id,e.nom])),g=(e={})=>Object.values(e).reduce((e,t)=>e+t,0),_=(e={})=>Object.entries(e).filter(([,e])=>e>0).map(([e,t])=>`${e} +${t}`).join(`, `),v=e=>e.reduce((e,t)=>g(t.points)>g(e.points)?t:e,e[0]);function y(e,t){let n=`<h4>Étape ${t+1} · ${f(e.consigne)}</h4>${e.document?`<p><em>Document « ${f(e.document.titre)} » :</em> ${e.document.lignes.map(f).join(` · `)}</p>`:``}${e.si_oubli?`<p><em>📌 Rappel si l'étape est manquée (montré au début d'une prochaine mission) :</em> ${f(e.si_oubli)}</p>`:``}`;switch(e.type){case`dialogue`:return`${n}<p><em>Dialogue avec ${f(m.get(e.interlocuteur)??e.interlocuteur)}.</em> Réponses attendues :</p>
        <ul>${[[`Verbal`,e.verbal],[`Paraverbal`,e.paraverbal],[`Non-verbal`,e.non_verbal]].map(([e,t])=>{let n=v([...t]);return`<li><strong>${e}</strong> : ${f(n.texte)} <span class="points">${_(n.points)}</span></li>`}).join(``)}</ul>`;case`observation`:return`${n}<p><em>Loupe.</em> Repères et classement attendu :</p>
        <ul>${e.elements.map(e=>`<li>${f(e.libelle)} → <strong>${e.effet===`gene`?`gêne`:`facilite`}</strong> <span class="points">${_(e.points)}</span></li>`).join(``)}</ul>`;case`decision`:{let t=v(e.choix);return`${n}<p><em>${f(e.question)}</em> Réponse attendue : <strong>${t.decision}</strong> · ${f(t.texte)} <span class="points">${_(t.points)}</span></p>`}case`relais`:return`${n}<p><em>Relais.</em> Personne à rejoindre : <strong>${f(m.get(e.destinataire)??e.destinataire)}</strong> <span class="points">${_(e.points)}</span></p>`;case`transmission`:return`${n}<p><em>Transmission.</em> Tri attendu (seuls les faits observés sont transmis) :</p>
        <ul>${e.phrases.map(e=>`<li>« ${f(e.texte)} » → <strong>${d[e.nature]}</strong> <span class="points">${_(e.points)}</span></li>`).join(``)}</ul>`;case`ordre`:return`${n}<p><em>Protocole.</em> Ordre attendu (mélangé à l'écran) :</p>
        <ol>${e.elements.map(e=>`<li>${f(e.texte)} <span class="points">${_(e.points)}</span></li>`).join(``)}</ol>`;case`selection`:return`${n}<p><em>${f(e.question)}</em> Réponses attendues :</p>
        <ul>${e.elements.map(e=>`<li>${f(e.texte)}${e.stock===void 0?``:` (stock ${e.stock}, seuil ${e.seuil})`} → <strong>${e.attendu?`à cocher`:`à laisser`}</strong> <span class="points">${_(e.points)}</span></li>`).join(``)}</ul>`;case`qcm`:return`${n}<p><em>QCM.</em> ${f(e.question)} <span class="points">${_(e.points)}</span></p>
        <ul>${e.options.map(e=>`<li>${e.juste?`<strong>`:``}${f(e.texte)}${e.juste?` ✔</strong>`:``}</li>`).join(``)}</ul>`;case`association`:return`${n}<p><em>Association.</em> Paires attendues :</p>
        <ul>${e.paires.map(e=>`<li><strong>${f(e.terme)}</strong> : ${f(e.definition)} <span class="points">${_(e.points)}</span></li>`).join(``)}</ul>`;case`tri`:return`${n}<p><em>Tri.</em> Rangement attendu :</p>
        <ul>${e.elements.map(t=>`<li>${f(t.texte)} → <strong>${f(e.categories.find(e=>e.id===t.categorie)?.libelle??``)}</strong> <span class="points">${_(t.points)}</span></li>`).join(``)}</ul>`}}var b=e=>new URL(`index.html${e?`?${e}`:``}`,location.href).href,x=p.familles??[],S=e=>x.filter(t=>u(e,t.prefixe)).map(e=>e.court);function C(e){let t=c(e),n=e.id.split(`-`)[0];return`
    <details class="mission" id="${f(e.id)}">
      <summary>
        <span class="mission__titre">${f(e.titre)} ${e.statut===`brouillon`?`<span class="brouillon">brouillon</span>`:``}</span>
        <span class="meta">${f(n)} · ${e.duree_min} min · ${f(h.get(e.lieu)??e.lieu)} · ${e.competences.map(e=>f(e.code)).filter((e,t,n)=>n.indexOf(e)===t).join(`, `)}</span>
        ${S(e).length?`<span class="etiquettes">${S(e).map(e=>`<span class="etiquette">${f(e)}</span>`).join(``)}</span>`:``}
      </summary>
      <p class="jouer">
        <a class="bouton-lien" href="${b(`mission=${n}`)}" target="_blank" rel="noopener">▶ Jouer cette mission</a>
        <a class="bouton-lien" href="${b(`mission=${n}&classe`)}" target="_blank" rel="noopener">📽 La projeter (mode classe)</a>
      </p>
      <p><strong>Situation :</strong> ${f(e.situation)}</p>
      ${e.variantes?.length?`<p><strong>Variantes tirées au hasard</strong> (mêmes réponses attendues) :</p>
      <ul>${e.variantes.map(e=>`<li><strong>${f(e.libelle)}</strong> : ${f(e.situation)}</li>`).join(``)}</ul>`:``}
      <p><strong>Objectif de l'élève :</strong> ${f(e.objectif_eleve)}</p>
      ${e.transfert?`<p class="meta">Situation de transfert : N4 possible.</p>`:``}
      <h4>Compétences et critères (référentiel)</h4>
      <ul>${e.competences.map(e=>`<li><strong>${f(e.code)}</strong> ${f(e.critere)} <span class="points">(${t[e.code]??0} points au maximum)</span></li>`).join(``)}</ul>
      <h4>Déroulé et réponses attendues</h4>
      ${e.etapes.map(y).join(``)}
      <h4>Questions de débriefing</h4>
      <ol>${e.debriefing.map(e=>`<li>${f(e)}</li>`).join(``)}</ol>
    </details>`}var w=[{id:`bloc2`,titre:`Bloc 2`,estDeLaMatiere:e=>e.discipline!==`PSE`},{id:`pse`,titre:`PSE`,estDeLaMatiere:e=>e.discipline===`PSE`}],T=[{id:`missions`,titre:`🏠 Missions dans l'aile`,estDuFormat:e=>e.format!==`entrainement`},{id:`entrainements`,titre:`⚡ Entraînements rapides`,estDuFormat:e=>e.format===`entrainement`}],E=w.map(e=>({...e,formats:T.map(t=>{let n=p.missions.filter(n=>e.estDeLaMatiere(n)&&t.estDuFormat(n)).sort((e,t)=>e.sequence_requise.localeCompare(t.sequence_requise)||e.id.localeCompare(t.id,`fr`,{numeric:!0})),r=[...new Set(n.map(e=>e.sequence_requise))].map(e=>({s:e,missions:n.filter(t=>t.sequence_requise===e)}));return{...t,ancre:`${e.id}-${t.id}`,nombre:n.length,sequences:r}})})),D=document.querySelector(`#enseignante`);D.innerHTML=`
  <header class="entete">
    <h1>Une journée aux Glycines · page enseignante</h1>
    <p>${f(p.referentiel.diplome)} · ${p.missions.length} activités</p>
    <div class="actions">
      <button type="button" class="imprimer" data-action="tout-ouvrir">Tout déplier</button>
      <button type="button" class="imprimer" data-action="tout-fermer">Tout replier</button>
      <button type="button" class="imprimer" onclick="window.print()">Imprimer</button>
    </div>
  </header>

  <section class="lien-classe">
    <h2>Ouvrir le jeu</h2>
    <p>Il n'y a pas de code à retenir : <strong>c'est l'adresse qui ouvre les missions</strong>. Dans le Bloc 2, une mission s'ouvre quand sa séquence a été vue. Les missions de PSE sont toujours ouvertes.</p>
    <ul class="ouvrir">
      <li><a class="bouton-lien bouton-lien--fort" href="${b(`classe`)}" target="_blank" rel="noopener">📽 Mode classe : toutes les missions ouvertes</a> <span class="meta">Pour le vidéoprojecteur : grands caractères, correction cachée jusqu'au bouton « Révéler ».</span></li>
      <li><a class="bouton-lien" href="${b(`sequence=S7`)}" target="_blank" rel="noopener">▶ Tout ouvert, sans mode classe</a> <span class="meta">Pour tester seule sur votre ordinateur.</span></li>
    </ul>
    <h3>Lien à donner aux élèves</h3>
    <p class="meta">Choisissez la dernière séquence vue en cours. Les élèves peuvent aussi changer eux-mêmes « Séquence vue en cours » en haut de la liste du Bloc 2.</p>
    <table class="sequences">
      ${l.map(e=>`<tr><th>${e}</th><td class="sequences__adresse"><code>${b(`sequence=${e}`)}</code></td><td class="sequences__boutons"><a class="petit" href="${b(`sequence=${e}`)}" target="_blank" rel="noopener">Ouvrir</a> <button type="button" class="petit" data-copier="${b(`sequence=${e}`)}">Copier</button></td></tr>`).join(``)}
    </table>
    <p class="meta" id="copie" role="status"></p>
  </section>

  <section class="bilans-classe" id="classe">
    <h2>Bilans de la classe</h2>
    <p>Les élèves téléchargent leur bilan depuis « 📄 Mon bilan » (bouton « 🗂 Fichier de données ») et vous le remettent (ENT, Pronote, clé USB). Ajoutez ici tous les fichiers d'un coup : vous obtenez le meilleur niveau de chaque élève pour chaque compétence.</p>
    <p class="meta">Tout est lu sur cet ordinateur : rien n'est envoyé ni gardé. En fermant la page, le tableau disparaît (téléchargez-le avant).</p>
    <label class="depot" data-depot>
      <input type="file" accept=".json,application/json" multiple data-fichiers>
      <span>📂 Choisir les fichiers .json des élèves</span>
      <span class="meta">ou les glisser ici</span>
    </label>
    <details class="codes">
      <summary>Ou coller des codes de reprise</summary>
      <p class="meta">Une ligne par élève : le nom, un point-virgule, puis le code. Exemple : <code>Dupont Léa ; M01-332.M05-23.K7</code></p>
      <textarea rows="5" data-codes spellcheck="false"></textarea>
      <button type="button" class="petit" data-action="ajouter-codes">Ajouter ces élèves</button>
    </details>
    <ul class="messages" data-messages role="status"></ul>
    <div data-resultat></div>
  </section>

  <nav class="sommaire" aria-label="Sommaire">
    ${E.map(e=>`<div><strong>${e.titre}</strong>${e.formats.filter(e=>e.nombre).map(e=>`<a href="#${e.ancre}">${e.titre} (${e.nombre})</a>`).join(``)}</div>`).join(``)}
    <div><strong>Repères</strong><a href="#classe">Bilans de la classe</a><a href="#niveaux">Niveaux N1 à N4</a><a href="#lexique">Lexique</a></div>
  </nav>

  ${E.map(e=>`
  <section class="matiere">
    <h2>${e.titre}</h2>
    ${e.formats.filter(e=>e.nombre).map(t=>`
    <h3 class="format" id="${t.ancre}">${t.titre} · ${t.nombre}</h3>
    ${t.sequences.map(({s:n,missions:r})=>`
    <details class="sequence" open>
      <summary>Séquence ${f(n)}${e.id===`pse`?` de PSE`:``} · ${r.length} ${t.id===`missions`?`mission`:`entraînement`}${r.length>1?`s`:``}</summary>
      ${r.map(C).join(``)}
    </details>`).join(``)}`).join(``)}
  </section>`).join(``)}

  <section id="niveaux">
    <h2>Niveaux</h2>
    <ul>${Object.entries(p.referentiel.niveaux).map(([e,t])=>`<li><strong>${e}</strong> : ${f(t)}</li>`).join(``)}</ul>
    <p class="meta">Calcul : part des points obtenus sur le maximum de la mission. Moins de 40 % : N1 ; moins de 70 % : N2 ; sinon N3. N4 seulement dans une mission de transfert, avec 90 % au moins.</p>
  </section>

  <section id="lexique">
    <h2>Lexique du métier (${p.lexique?.length??0} mots touchables dans les missions)</h2>
    <p class="meta">Définitions reprises mot pour mot des rubriques « Lexique » des séances. Fichier : content/lexique.json.</p>
    <ul>${(p.lexique??[]).map(e=>`<li><strong>${f(e.mot)}</strong> : ${f(e.definition)} <span class="meta">(${f(e.source)})</span></li>`).join(``)}</ul>
  </section>`;var O=()=>D.querySelectorAll(`details.mission, details.sequence`);D.addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(t&&(t.dataset.action===`tout-ouvrir`&&O().forEach(e=>e.open=!0),t.dataset.action===`tout-fermer`&&D.querySelectorAll(`details.mission`).forEach(e=>e.open=!1),t.dataset.copier)){let e=D.querySelector(`#copie`);navigator.clipboard?.writeText(t.dataset.copier).then(()=>e.textContent=`Lien copié.`,()=>e.textContent=`Copie impossible : sélectionnez le lien à la main.`)}});var k=[{titre:`Bloc 2`,referentiel:p.referentiel},...p.referentielPse?[{titre:`PSE`,referentiel:p.referentielPse}]:[]],A=[],j=D.querySelector(`#classe`),M=j.querySelector(`[data-messages]`),N=j.querySelector(`[data-resultat]`);function P(){if(!A.length){N.innerHTML=``;return}let e=o(A,p.missions,k);N.innerHTML=`
    <h3>${A.length} élève${A.length>1?`s`:``}</h3>
    <div class="actions">
      <button type="button" class="petit" data-action="classe-csv">📊 Télécharger le tableau (LibreOffice ou Excel)</button>
      <button type="button" class="petit" data-action="classe-imprimer">🖨 Imprimer le tableau</button>
      <button type="button" class="petit" data-action="classe-vider">Vider</button>
    </div>
    ${e.map(e=>`
      <h4>${f(e.titre)}</h4>
      <div class="defilement">
        <table class="tableau-classe">
          <thead><tr><th>Élève</th><th>Missions faites</th>${e.competences.map(e=>`<th title="${f(e.intitule)}">${f(e.code)}</th>`).join(``)}</tr></thead>
          <tbody>${e.lignes.map(e=>`
            <tr><th>${f(t(e.eleve))}${e.eleve.classe?` <span class="meta">${f(e.eleve.classe)}</span>`:``}${e.date?`<br><span class="meta">${f(new Date(e.date).toLocaleDateString(`fr-FR`))}</span>`:``}</th>
              <td>${e.missionsFaites}</td>
              ${e.niveaux.map((t,n)=>`<td>${t?`<span class="niveau niveau--${t}${e.confirmes[n]===t?``:` niveau--a-confirmer`}" title="${e.confirmes[n]===t?`Confirmé dans au moins deux missions`:`Atteint dans une seule mission : à confirmer`}">${t}</span>`:`<span class="meta">·</span>`}</td>`).join(``)}</tr>`).join(``)}
          </tbody>
          <tfoot>
            <tr><th>Acquis (N3 ou N4)</th><td></td>${e.synthese.map(t=>`<td>${t.acquise}/${e.lignes.length}</td>`).join(``)}</tr>
            <tr><th>Acquis confirmé</th><td></td>${e.synthese.map(t=>`<td>${t.confirmee}/${e.lignes.length}</td>`).join(``)}</tr>
          </tfoot>
        </table>
      </div>
      ${i(e).length?`<p class="points-faibles">🎯 <strong>À reprendre en classe en priorité :</strong> ${i(e).map(t=>`<span title="${f(e.competences.find(e=>e.code===t.code)?.intitule??``)}">${f(t.code)}</span> (${t.travaillee?`acquis par ${t.acquise} sur ${t.travaillee} qui l'ont travaillée`:`jamais travaillée`})`).join(` · `)}</p>`:``}
      <details class="legende"><summary>Que veulent dire les codes ?</summary>
        <ul>${e.competences.map(e=>`<li><strong>${f(e.code)}</strong> ${f(e.intitule)}</li>`).join(``)}</ul>
      </details>`).join(``)}
    <p class="meta">Meilleur niveau obtenu dans le jeu, toutes missions confondues. Niveau en pointillés : atteint dans une seule mission, pas encore confirmé (il faut deux missions). « · » : compétence pas encore travaillée.</p>`}function F(e){let t=[],n=0;for(let{origine:r,lecture:i}of e)`erreur`in i?t.push(`<li class="erreur">${r?`${f(r)} : `:``}${f(i.erreur)}</li>`):(A=s(A,i.bilan),n++,i.avertissement&&t.push(`<li class="avertissement">${r?`${f(r)} : `:``}${f(i.avertissement)}</li>`));n&&t.unshift(`<li>${n} bilan${n>1?`s`:``} ajouté${n>1?`s`:``}.</li>`),M.innerHTML=t.join(``),P()}async function I(e){let t=[...e];F(await Promise.all(t.map(async e=>({origine:e.name,lecture:e.size>1e6?{erreur:`fichier trop gros.`}:a(await e.text(),p.missions)}))))}var L=j.querySelector(`[data-fichiers]`);L.addEventListener(`change`,()=>{L.files&&I(L.files),L.value=``});var R=j.querySelector(`[data-depot]`);R.addEventListener(`dragover`,e=>{e.preventDefault(),R.classList.add(`depot--survol`)}),R.addEventListener(`dragleave`,()=>R.classList.remove(`depot--survol`)),R.addEventListener(`drop`,e=>{e.preventDefault(),R.classList.remove(`depot--survol`),e.dataTransfer?.files.length&&I(e.dataTransfer.files)}),j.addEventListener(`click`,e=>{let t=e.target.closest(`button`)?.dataset.action;if(t===`ajouter-codes`){let e=j.querySelector(`[data-codes]`),t=e.value.split(/\r?\n/).filter(e=>e.trim());F(t.map(e=>({origine:``,lecture:n(e,p.missions)}))),t.length&&(e.value=``)}if(t===`classe-vider`&&(A=[],M.innerHTML=``,P()),t===`classe-csv`){let e=URL.createObjectURL(new Blob([r(o(A,p.missions,k))],{type:`text/csv;charset=utf-8`})),t=document.createElement(`a`);t.href=e,t.download=`bilans-classe-glycines-${new Date().toISOString().slice(0,10)}.csv`,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(e),1e3)}if(t===`classe-imprimer`){document.documentElement.classList.add(`impression-classe`),j.querySelectorAll(`.legende`).forEach(e=>e.open=!0);let e=()=>{document.documentElement.classList.remove(`impression-classe`),window.removeEventListener(`afterprint`,e)};window.addEventListener(`afterprint`,e),window.print()}}),window.addEventListener(`beforeprint`,()=>{document.documentElement.classList.contains(`impression-classe`)||O().forEach(e=>e.open=!0)});