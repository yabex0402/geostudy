// 詳細編の土台。id は日本が "jreg"（記録を引きつぐため）、ほかの国は "d"＋国コード
(function(){
const R=window.DETAIL={};
window.DCONT={eu:"ヨーロッパ",as:"アジア",na:"北アメリカ・中米",sa:"南アメリカ",af:"アフリカ",oc:"オセアニア"};
R.jreg={cc:"jp",cont:"as",name:"日本（8地方）",short:"日本",names:window.JREG.names,q:window.JREG.q,file:"japan-pref.json",flat:true}; // flat：地図の座標が投影ずみ
window.DADD=(cc,cont,name,names,q)=>{R["d"+cc]={cc,cont,name:name+"詳細",short:name,names,q,file:"detail/"+cc+".json"}};
window.isReg=m=>Object.prototype.hasOwnProperty.call(R,m);
})();
