import '../league-badges.js';
export function assignCompetition(card){
 const info=globalThis.F90LeagueBadge.resolve({...card,competitionId:undefined,competitionBasis:undefined});
 card.competitionId=info.id;card.competitionBasis=info.basis;
 return card;
}
