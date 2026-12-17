// Return fixed diagnostic labels only. API errors can echo credentials or requests.
export function accessFailure(status,raw=''){
 let value;try{value=JSON.parse(raw);}catch{}
 if(status===403&&/^\s*(?:<!doctype\s+html|<html)/i.test(raw))return {category:'gateway',hint:'Получена HTML-страница отказа вместо ответа API. Причину должен проверить провайдер по идентификатору запроса.'};
 const message=String(value?.error?.message??value?.message??raw).toLowerCase();
 if(status===402||/billing|payment|insufficient (?:funds|balance|credit)|balance.*(?:low|zero|insufficient)|плат[её]ж|недостаточно средств/.test(message))return {category:'billing',hint:'Ответ API указывает на оплату: проверьте активность платёжного аккаунта и доступные средства.'};
 if(/expired|revoked|invalid.*(?:api.?key|token)|api.?key.*invalid|ист[её]к|отозван/.test(message)||status===401)return {category:'credentials',hint:'Проверьте срок действия ключа и его актуальность. Ключ вводится только на сервере.'};
 if(/scope/.test(message))return {category:'scope',hint:'Проверьте область действия API-ключа: для генерации Яндекса нужна yc.ai.foundationModels.execute.'};
 if(/permission|access denied|not authorized|role|forbidden/.test(message)&&status===403)return {category:'permissions',hint:'Ответ API указывает на отказ в правах. Для Яндекса проверьте роль ai.languageModels.user сервисного аккаунта в каталоге модели.'};
 if(status===403)return {category:'access-denied',hint:'API запретил запрос, но точную причину установить не удалось. Нужна проверка доступа в кабинете провайдера.'};
 if(status===429)return {category:'rate-limit',hint:'API ограничил частоту запросов или квоту.'};
 if(status>=500)return {category:'service',hint:'Ошибка сервиса провайдера. Повторите проверку позже.'};
 return {category:'request',hint:'API отклонил запрос. Нужно проверить настройки модели и доступ к ней.'};
}


export function modelApiError(response,label){
 const category=response.headers.get('x-f90-api-category');
 const clientRequestId=response.headers.get('x-f90-client-request-id');
 const safeCategory=['billing','credentials','scope','permissions','access-denied','rate-limit','service','request','gateway'].includes(category)?category:undefined;
 const safeId=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(clientRequestId||'')?clientRequestId:undefined;
 const detail=[safeCategory,safeId&&'request='+safeId].filter(Boolean).join('; ');
 const error=new Error(label+' '+response.status+(detail?' ['+detail+']':''));
 error.name='ModelApiError';error.http=response.status;error.apiCategory=safeCategory;error.clientRequestId=safeId;
 return error;
}
export function researchCheckError(cause,articlesRead,sourceKind){
 const error=new Error('Проверка источников недоступна: '+cause.message,{cause});
 error.name='ResearchCheckError';error.articlesRead=articlesRead;error.sourceKind=sourceKind;
 for(const key of ['http','apiCategory','clientRequestId'])if(cause[key]!==undefined)error[key]=cause[key];
 return error;
}
