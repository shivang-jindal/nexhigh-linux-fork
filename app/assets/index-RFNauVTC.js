const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/CommandCenter-Cn02U6GP.js","assets/explanations-D1_Q1v7z.js","assets/download-D8cAqb20.js","assets/copy-7dTE6UYh.js","assets/Health-TVBaM6Kq.js","assets/info-CWkefAZ9.js","assets/circle-check-xcVk_sLL.js","assets/circle-x-TxHJmMWo.js","assets/Timeline-D0NlBkl_.js","assets/Snapshots-CMOpwOdN.js","assets/rotate-ccw-BJSND0Ja.js","assets/Guide-CwMAdM2T.js","assets/circle-help-zs5Rv1h_.js","assets/Cleaner-DAUEmOJj.js","assets/square-BmS-608T.js","assets/Digest-CTS8GeYi.js","assets/shield-alert-BfuTXhtz.js","assets/Advisor-CYfFzk9X.js","assets/Budgets-DtkpGhux.js","assets/Services-RM1bWqT1.js","assets/Storage-MfVlLuuX.js","assets/Security-C-P6qyD8.js","assets/Privacy-CdvG-brF.js","assets/Diagnostics-_prWpmj3.js","assets/Settings-DJYZ9MRb.js","assets/Account-DEX8Cdi3.js"])))=>i.map(i=>d[i]);
(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const c of document.querySelectorAll('link[rel="modulepreload"]'))l(c);new MutationObserver(c=>{for(const f of c)if(f.type==="childList")for(const h of f.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&l(h)}).observe(document,{childList:!0,subtree:!0});function s(c){const f={};return c.integrity&&(f.integrity=c.integrity),c.referrerPolicy&&(f.referrerPolicy=c.referrerPolicy),c.crossOrigin==="use-credentials"?f.credentials="include":c.crossOrigin==="anonymous"?f.credentials="omit":f.credentials="same-origin",f}function l(c){if(c.ep)return;c.ep=!0;const f=s(c);fetch(c.href,f)}})();function Ff(i){return i&&i.__esModule&&Object.prototype.hasOwnProperty.call(i,"default")?i.default:i}var Za={exports:{}},hi={},el={exports:{}},Z={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var $d;function dg(){if($d)return Z;$d=1;var i=Symbol.for("react.element"),n=Symbol.for("react.portal"),s=Symbol.for("react.fragment"),l=Symbol.for("react.strict_mode"),c=Symbol.for("react.profiler"),f=Symbol.for("react.provider"),h=Symbol.for("react.context"),v=Symbol.for("react.forward_ref"),w=Symbol.for("react.suspense"),I=Symbol.for("react.memo"),A=Symbol.for("react.lazy"),M=Symbol.iterator;function T(_){return _===null||typeof _!="object"?null:(_=M&&_[M]||_["@@iterator"],typeof _=="function"?_:null)}var q={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},ae=Object.assign,Q={};function ne(_,x,X){this.props=_,this.context=x,this.refs=Q,this.updater=X||q}ne.prototype.isReactComponent={},ne.prototype.setState=function(_,x){if(typeof _!="object"&&typeof _!="function"&&_!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,_,x,"setState")},ne.prototype.forceUpdate=function(_){this.updater.enqueueForceUpdate(this,_,"forceUpdate")};function Pe(){}Pe.prototype=ne.prototype;function De(_,x,X){this.props=_,this.context=x,this.refs=Q,this.updater=X||q}var tt=De.prototype=new Pe;tt.constructor=De,ae(tt,ne.prototype),tt.isPureReactComponent=!0;var Ee=Array.isArray,nt=Object.prototype.hasOwnProperty,Ce={current:null},Oe={key:!0,ref:!0,__self:!0,__source:!0};function We(_,x,X){var te,ie={},se=null,de=null;if(x!=null)for(te in x.ref!==void 0&&(de=x.ref),x.key!==void 0&&(se=""+x.key),x)nt.call(x,te)&&!Oe.hasOwnProperty(te)&&(ie[te]=x[te]);var le=arguments.length-2;if(le===1)ie.children=X;else if(1<le){for(var ge=Array(le),rt=0;rt<le;rt++)ge[rt]=arguments[rt+2];ie.children=ge}if(_&&_.defaultProps)for(te in le=_.defaultProps,le)ie[te]===void 0&&(ie[te]=le[te]);return{$$typeof:i,type:_,key:se,ref:de,props:ie,_owner:Ce.current}}function wt(_,x){return{$$typeof:i,type:_.type,key:x,ref:_.ref,props:_.props,_owner:_._owner}}function lt(_){return typeof _=="object"&&_!==null&&_.$$typeof===i}function Nt(_){var x={"=":"=0",":":"=2"};return"$"+_.replace(/[=:]/g,function(X){return x[X]})}var $=/\/+/g;function Y(_,x){return typeof _=="object"&&_!==null&&_.key!=null?Nt(""+_.key):x.toString(36)}function J(_,x,X,te,ie){var se=typeof _;(se==="undefined"||se==="boolean")&&(_=null);var de=!1;if(_===null)de=!0;else switch(se){case"string":case"number":de=!0;break;case"object":switch(_.$$typeof){case i:case n:de=!0}}if(de)return de=_,ie=ie(de),_=te===""?"."+Y(de,0):te,Ee(ie)?(X="",_!=null&&(X=_.replace($,"$&/")+"/"),J(ie,x,X,"",function(rt){return rt})):ie!=null&&(lt(ie)&&(ie=wt(ie,X+(!ie.key||de&&de.key===ie.key?"":(""+ie.key).replace($,"$&/")+"/")+_)),x.push(ie)),1;if(de=0,te=te===""?".":te+":",Ee(_))for(var le=0;le<_.length;le++){se=_[le];var ge=te+Y(se,le);de+=J(se,x,X,ge,ie)}else if(ge=T(_),typeof ge=="function")for(_=ge.call(_),le=0;!(se=_.next()).done;)se=se.value,ge=te+Y(se,le++),de+=J(se,x,X,ge,ie);else if(se==="object")throw x=String(_),Error("Objects are not valid as a React child (found: "+(x==="[object Object]"?"object with keys {"+Object.keys(_).join(", ")+"}":x)+"). If you meant to render a collection of children, use an array instead.");return de}function Ge(_,x,X){if(_==null)return _;var te=[],ie=0;return J(_,te,"","",function(se){return x.call(X,se,ie++)}),te}function Ke(_){if(_._status===-1){var x=_._result;x=x(),x.then(function(X){(_._status===0||_._status===-1)&&(_._status=1,_._result=X)},function(X){(_._status===0||_._status===-1)&&(_._status=2,_._result=X)}),_._status===-1&&(_._status=0,_._result=x)}if(_._status===1)return _._result.default;throw _._result}var ke={current:null},L={transition:null},W={ReactCurrentDispatcher:ke,ReactCurrentBatchConfig:L,ReactCurrentOwner:Ce};function z(){throw Error("act(...) is not supported in production builds of React.")}return Z.Children={map:Ge,forEach:function(_,x,X){Ge(_,function(){x.apply(this,arguments)},X)},count:function(_){var x=0;return Ge(_,function(){x++}),x},toArray:function(_){return Ge(_,function(x){return x})||[]},only:function(_){if(!lt(_))throw Error("React.Children.only expected to receive a single React element child.");return _}},Z.Component=ne,Z.Fragment=s,Z.Profiler=c,Z.PureComponent=De,Z.StrictMode=l,Z.Suspense=w,Z.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=W,Z.act=z,Z.cloneElement=function(_,x,X){if(_==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+_+".");var te=ae({},_.props),ie=_.key,se=_.ref,de=_._owner;if(x!=null){if(x.ref!==void 0&&(se=x.ref,de=Ce.current),x.key!==void 0&&(ie=""+x.key),_.type&&_.type.defaultProps)var le=_.type.defaultProps;for(ge in x)nt.call(x,ge)&&!Oe.hasOwnProperty(ge)&&(te[ge]=x[ge]===void 0&&le!==void 0?le[ge]:x[ge])}var ge=arguments.length-2;if(ge===1)te.children=X;else if(1<ge){le=Array(ge);for(var rt=0;rt<ge;rt++)le[rt]=arguments[rt+2];te.children=le}return{$$typeof:i,type:_.type,key:ie,ref:se,props:te,_owner:de}},Z.createContext=function(_){return _={$$typeof:h,_currentValue:_,_currentValue2:_,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},_.Provider={$$typeof:f,_context:_},_.Consumer=_},Z.createElement=We,Z.createFactory=function(_){var x=We.bind(null,_);return x.type=_,x},Z.createRef=function(){return{current:null}},Z.forwardRef=function(_){return{$$typeof:v,render:_}},Z.isValidElement=lt,Z.lazy=function(_){return{$$typeof:A,_payload:{_status:-1,_result:_},_init:Ke}},Z.memo=function(_,x){return{$$typeof:I,type:_,compare:x===void 0?null:x}},Z.startTransition=function(_){var x=L.transition;L.transition={};try{_()}finally{L.transition=x}},Z.unstable_act=z,Z.useCallback=function(_,x){return ke.current.useCallback(_,x)},Z.useContext=function(_){return ke.current.useContext(_)},Z.useDebugValue=function(){},Z.useDeferredValue=function(_){return ke.current.useDeferredValue(_)},Z.useEffect=function(_,x){return ke.current.useEffect(_,x)},Z.useId=function(){return ke.current.useId()},Z.useImperativeHandle=function(_,x,X){return ke.current.useImperativeHandle(_,x,X)},Z.useInsertionEffect=function(_,x){return ke.current.useInsertionEffect(_,x)},Z.useLayoutEffect=function(_,x){return ke.current.useLayoutEffect(_,x)},Z.useMemo=function(_,x){return ke.current.useMemo(_,x)},Z.useReducer=function(_,x,X){return ke.current.useReducer(_,x,X)},Z.useRef=function(_){return ke.current.useRef(_)},Z.useState=function(_){return ke.current.useState(_)},Z.useSyncExternalStore=function(_,x,X){return ke.current.useSyncExternalStore(_,x,X)},Z.useTransition=function(){return ke.current.useTransition()},Z.version="18.3.1",Z}var Vd;function xl(){return Vd||(Vd=1,el.exports=dg()),el.exports}/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Hd;function fg(){if(Hd)return hi;Hd=1;var i=xl(),n=Symbol.for("react.element"),s=Symbol.for("react.fragment"),l=Object.prototype.hasOwnProperty,c=i.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,f={key:!0,ref:!0,__self:!0,__source:!0};function h(v,w,I){var A,M={},T=null,q=null;I!==void 0&&(T=""+I),w.key!==void 0&&(T=""+w.key),w.ref!==void 0&&(q=w.ref);for(A in w)l.call(w,A)&&!f.hasOwnProperty(A)&&(M[A]=w[A]);if(v&&v.defaultProps)for(A in w=v.defaultProps,w)M[A]===void 0&&(M[A]=w[A]);return{$$typeof:n,type:v,key:T,ref:q,props:M,_owner:c.current}}return hi.Fragment=s,hi.jsx=h,hi.jsxs=h,hi}var Wd;function hg(){return Wd||(Wd=1,Za.exports=fg()),Za.exports}var p=hg(),O=xl();const pg=Ff(O);var Os={},tl={exports:{}},Ze={},nl={exports:{}},rl={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Gd;function mg(){return Gd||(Gd=1,(function(i){function n(L,W){var z=L.length;L.push(W);e:for(;0<z;){var _=z-1>>>1,x=L[_];if(0<c(x,W))L[_]=W,L[z]=x,z=_;else break e}}function s(L){return L.length===0?null:L[0]}function l(L){if(L.length===0)return null;var W=L[0],z=L.pop();if(z!==W){L[0]=z;e:for(var _=0,x=L.length,X=x>>>1;_<X;){var te=2*(_+1)-1,ie=L[te],se=te+1,de=L[se];if(0>c(ie,z))se<x&&0>c(de,ie)?(L[_]=de,L[se]=z,_=se):(L[_]=ie,L[te]=z,_=te);else if(se<x&&0>c(de,z))L[_]=de,L[se]=z,_=se;else break e}}return W}function c(L,W){var z=L.sortIndex-W.sortIndex;return z!==0?z:L.id-W.id}if(typeof performance=="object"&&typeof performance.now=="function"){var f=performance;i.unstable_now=function(){return f.now()}}else{var h=Date,v=h.now();i.unstable_now=function(){return h.now()-v}}var w=[],I=[],A=1,M=null,T=3,q=!1,ae=!1,Q=!1,ne=typeof setTimeout=="function"?setTimeout:null,Pe=typeof clearTimeout=="function"?clearTimeout:null,De=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function tt(L){for(var W=s(I);W!==null;){if(W.callback===null)l(I);else if(W.startTime<=L)l(I),W.sortIndex=W.expirationTime,n(w,W);else break;W=s(I)}}function Ee(L){if(Q=!1,tt(L),!ae)if(s(w)!==null)ae=!0,Ke(nt);else{var W=s(I);W!==null&&ke(Ee,W.startTime-L)}}function nt(L,W){ae=!1,Q&&(Q=!1,Pe(We),We=-1),q=!0;var z=T;try{for(tt(W),M=s(w);M!==null&&(!(M.expirationTime>W)||L&&!Nt());){var _=M.callback;if(typeof _=="function"){M.callback=null,T=M.priorityLevel;var x=_(M.expirationTime<=W);W=i.unstable_now(),typeof x=="function"?M.callback=x:M===s(w)&&l(w),tt(W)}else l(w);M=s(w)}if(M!==null)var X=!0;else{var te=s(I);te!==null&&ke(Ee,te.startTime-W),X=!1}return X}finally{M=null,T=z,q=!1}}var Ce=!1,Oe=null,We=-1,wt=5,lt=-1;function Nt(){return!(i.unstable_now()-lt<wt)}function $(){if(Oe!==null){var L=i.unstable_now();lt=L;var W=!0;try{W=Oe(!0,L)}finally{W?Y():(Ce=!1,Oe=null)}}else Ce=!1}var Y;if(typeof De=="function")Y=function(){De($)};else if(typeof MessageChannel<"u"){var J=new MessageChannel,Ge=J.port2;J.port1.onmessage=$,Y=function(){Ge.postMessage(null)}}else Y=function(){ne($,0)};function Ke(L){Oe=L,Ce||(Ce=!0,Y())}function ke(L,W){We=ne(function(){L(i.unstable_now())},W)}i.unstable_IdlePriority=5,i.unstable_ImmediatePriority=1,i.unstable_LowPriority=4,i.unstable_NormalPriority=3,i.unstable_Profiling=null,i.unstable_UserBlockingPriority=2,i.unstable_cancelCallback=function(L){L.callback=null},i.unstable_continueExecution=function(){ae||q||(ae=!0,Ke(nt))},i.unstable_forceFrameRate=function(L){0>L||125<L?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):wt=0<L?Math.floor(1e3/L):5},i.unstable_getCurrentPriorityLevel=function(){return T},i.unstable_getFirstCallbackNode=function(){return s(w)},i.unstable_next=function(L){switch(T){case 1:case 2:case 3:var W=3;break;default:W=T}var z=T;T=W;try{return L()}finally{T=z}},i.unstable_pauseExecution=function(){},i.unstable_requestPaint=function(){},i.unstable_runWithPriority=function(L,W){switch(L){case 1:case 2:case 3:case 4:case 5:break;default:L=3}var z=T;T=L;try{return W()}finally{T=z}},i.unstable_scheduleCallback=function(L,W,z){var _=i.unstable_now();switch(typeof z=="object"&&z!==null?(z=z.delay,z=typeof z=="number"&&0<z?_+z:_):z=_,L){case 1:var x=-1;break;case 2:x=250;break;case 5:x=1073741823;break;case 4:x=1e4;break;default:x=5e3}return x=z+x,L={id:A++,callback:W,priorityLevel:L,startTime:z,expirationTime:x,sortIndex:-1},z>_?(L.sortIndex=z,n(I,L),s(w)===null&&L===s(I)&&(Q?(Pe(We),We=-1):Q=!0,ke(Ee,z-_))):(L.sortIndex=x,n(w,L),ae||q||(ae=!0,Ke(nt))),L},i.unstable_shouldYield=Nt,i.unstable_wrapCallback=function(L){var W=T;return function(){var z=T;T=W;try{return L.apply(this,arguments)}finally{T=z}}}})(rl)),rl}var Kd;function gg(){return Kd||(Kd=1,nl.exports=mg()),nl.exports}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var qd;function yg(){if(qd)return Ze;qd=1;var i=xl(),n=gg();function s(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,r=1;r<arguments.length;r++)t+="&args[]="+encodeURIComponent(arguments[r]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var l=new Set,c={};function f(e,t){h(e,t),h(e+"Capture",t)}function h(e,t){for(c[e]=t,e=0;e<t.length;e++)l.add(t[e])}var v=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),w=Object.prototype.hasOwnProperty,I=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,A={},M={};function T(e){return w.call(M,e)?!0:w.call(A,e)?!1:I.test(e)?M[e]=!0:(A[e]=!0,!1)}function q(e,t,r,o){if(r!==null&&r.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return o?!1:r!==null?!r.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function ae(e,t,r,o){if(t===null||typeof t>"u"||q(e,t,r,o))return!0;if(o)return!1;if(r!==null)switch(r.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function Q(e,t,r,o,a,u,d){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=o,this.attributeNamespace=a,this.mustUseProperty=r,this.propertyName=e,this.type=t,this.sanitizeURL=u,this.removeEmptyString=d}var ne={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ne[e]=new Q(e,0,!1,e,null,!1,!1)}),[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];ne[t]=new Q(t,1,!1,e[1],null,!1,!1)}),["contentEditable","draggable","spellCheck","value"].forEach(function(e){ne[e]=new Q(e,2,!1,e.toLowerCase(),null,!1,!1)}),["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ne[e]=new Q(e,2,!1,e,null,!1,!1)}),"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ne[e]=new Q(e,3,!1,e.toLowerCase(),null,!1,!1)}),["checked","multiple","muted","selected"].forEach(function(e){ne[e]=new Q(e,3,!0,e,null,!1,!1)}),["capture","download"].forEach(function(e){ne[e]=new Q(e,4,!1,e,null,!1,!1)}),["cols","rows","size","span"].forEach(function(e){ne[e]=new Q(e,6,!1,e,null,!1,!1)}),["rowSpan","start"].forEach(function(e){ne[e]=new Q(e,5,!1,e.toLowerCase(),null,!1,!1)});var Pe=/[\-:]([a-z])/g;function De(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(Pe,De);ne[t]=new Q(t,1,!1,e,null,!1,!1)}),"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(Pe,De);ne[t]=new Q(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)}),["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(Pe,De);ne[t]=new Q(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)}),["tabIndex","crossOrigin"].forEach(function(e){ne[e]=new Q(e,1,!1,e.toLowerCase(),null,!1,!1)}),ne.xlinkHref=new Q("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1),["src","href","action","formAction"].forEach(function(e){ne[e]=new Q(e,1,!1,e.toLowerCase(),null,!0,!0)});function tt(e,t,r,o){var a=ne.hasOwnProperty(t)?ne[t]:null;(a!==null?a.type!==0:o||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(ae(t,r,a,o)&&(r=null),o||a===null?T(t)&&(r===null?e.removeAttribute(t):e.setAttribute(t,""+r)):a.mustUseProperty?e[a.propertyName]=r===null?a.type===3?!1:"":r:(t=a.attributeName,o=a.attributeNamespace,r===null?e.removeAttribute(t):(a=a.type,r=a===3||a===4&&r===!0?"":""+r,o?e.setAttributeNS(o,t,r):e.setAttribute(t,r))))}var Ee=i.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,nt=Symbol.for("react.element"),Ce=Symbol.for("react.portal"),Oe=Symbol.for("react.fragment"),We=Symbol.for("react.strict_mode"),wt=Symbol.for("react.profiler"),lt=Symbol.for("react.provider"),Nt=Symbol.for("react.context"),$=Symbol.for("react.forward_ref"),Y=Symbol.for("react.suspense"),J=Symbol.for("react.suspense_list"),Ge=Symbol.for("react.memo"),Ke=Symbol.for("react.lazy"),ke=Symbol.for("react.offscreen"),L=Symbol.iterator;function W(e){return e===null||typeof e!="object"?null:(e=L&&e[L]||e["@@iterator"],typeof e=="function"?e:null)}var z=Object.assign,_;function x(e){if(_===void 0)try{throw Error()}catch(r){var t=r.stack.trim().match(/\n( *(at )?)/);_=t&&t[1]||""}return`
`+_+e}var X=!1;function te(e,t){if(!e||X)return"";X=!0;var r=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(E){var o=E}Reflect.construct(e,[],t)}else{try{t.call()}catch(E){o=E}e.call(t.prototype)}else{try{throw Error()}catch(E){o=E}e()}}catch(E){if(E&&o&&typeof E.stack=="string"){for(var a=E.stack.split(`
`),u=o.stack.split(`
`),d=a.length-1,m=u.length-1;1<=d&&0<=m&&a[d]!==u[m];)m--;for(;1<=d&&0<=m;d--,m--)if(a[d]!==u[m]){if(d!==1||m!==1)do if(d--,m--,0>m||a[d]!==u[m]){var g=`
`+a[d].replace(" at new "," at ");return e.displayName&&g.includes("<anonymous>")&&(g=g.replace("<anonymous>",e.displayName)),g}while(1<=d&&0<=m);break}}}finally{X=!1,Error.prepareStackTrace=r}return(e=e?e.displayName||e.name:"")?x(e):""}function ie(e){switch(e.tag){case 5:return x(e.type);case 16:return x("Lazy");case 13:return x("Suspense");case 19:return x("SuspenseList");case 0:case 2:case 15:return e=te(e.type,!1),e;case 11:return e=te(e.type.render,!1),e;case 1:return e=te(e.type,!0),e;default:return""}}function se(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case Oe:return"Fragment";case Ce:return"Portal";case wt:return"Profiler";case We:return"StrictMode";case Y:return"Suspense";case J:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case Nt:return(e.displayName||"Context")+".Consumer";case lt:return(e._context.displayName||"Context")+".Provider";case $:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Ge:return t=e.displayName||null,t!==null?t:se(e.type)||"Memo";case Ke:t=e._payload,e=e._init;try{return se(e(t))}catch{}}return null}function de(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return se(t);case 8:return t===We?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function le(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ge(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function rt(e){var t=ge(e)?"checked":"value",r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),o=""+e[t];if(!e.hasOwnProperty(t)&&typeof r<"u"&&typeof r.get=="function"&&typeof r.set=="function"){var a=r.get,u=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return a.call(this)},set:function(d){o=""+d,u.call(this,d)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return o},setValue:function(d){o=""+d},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function Ti(e){e._valueTracker||(e._valueTracker=rt(e))}function ql(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var r=t.getValue(),o="";return e&&(o=ge(e)?e.checked?"true":"false":e.value),e=o,e!==r?(t.setValue(e),!0):!1}function Ci(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function so(e,t){var r=t.checked;return z({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:r??e._wrapperState.initialChecked})}function Ql(e,t){var r=t.defaultValue==null?"":t.defaultValue,o=t.checked!=null?t.checked:t.defaultChecked;r=le(t.value!=null?t.value:r),e._wrapperState={initialChecked:o,initialValue:r,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function Yl(e,t){t=t.checked,t!=null&&tt(e,"checked",t,!1)}function oo(e,t){Yl(e,t);var r=le(t.value),o=t.type;if(r!=null)o==="number"?(r===0&&e.value===""||e.value!=r)&&(e.value=""+r):e.value!==""+r&&(e.value=""+r);else if(o==="submit"||o==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?ao(e,t.type,r):t.hasOwnProperty("defaultValue")&&ao(e,t.type,le(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function Jl(e,t,r){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var o=t.type;if(!(o!=="submit"&&o!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,r||t===e.value||(e.value=t),e.defaultValue=t}r=e.name,r!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,r!==""&&(e.name=r)}function ao(e,t,r){(t!=="number"||Ci(e.ownerDocument)!==e)&&(r==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+r&&(e.defaultValue=""+r))}var Pr=Array.isArray;function Yn(e,t,r,o){if(e=e.options,t){t={};for(var a=0;a<r.length;a++)t["$"+r[a]]=!0;for(r=0;r<e.length;r++)a=t.hasOwnProperty("$"+e[r].value),e[r].selected!==a&&(e[r].selected=a),a&&o&&(e[r].defaultSelected=!0)}else{for(r=""+le(r),t=null,a=0;a<e.length;a++){if(e[a].value===r){e[a].selected=!0,o&&(e[a].defaultSelected=!0);return}t!==null||e[a].disabled||(t=e[a])}t!==null&&(t.selected=!0)}}function lo(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(s(91));return z({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function Xl(e,t){var r=t.value;if(r==null){if(r=t.children,t=t.defaultValue,r!=null){if(t!=null)throw Error(s(92));if(Pr(r)){if(1<r.length)throw Error(s(93));r=r[0]}t=r}t==null&&(t=""),r=t}e._wrapperState={initialValue:le(r)}}function Zl(e,t){var r=le(t.value),o=le(t.defaultValue);r!=null&&(r=""+r,r!==e.value&&(e.value=r),t.defaultValue==null&&e.defaultValue!==r&&(e.defaultValue=r)),o!=null&&(e.defaultValue=""+o)}function eu(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function tu(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function uo(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?tu(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var xi,nu=(function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,r,o,a){MSApp.execUnsafeLocalFunction(function(){return e(t,r,o,a)})}:e})(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(xi=xi||document.createElement("div"),xi.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=xi.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Nr(e,t){if(t){var r=e.firstChild;if(r&&r===e.lastChild&&r.nodeType===3){r.nodeValue=t;return}}e.textContent=t}var Rr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},mp=["Webkit","ms","Moz","O"];Object.keys(Rr).forEach(function(e){mp.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),Rr[t]=Rr[e]})});function ru(e,t,r){return t==null||typeof t=="boolean"||t===""?"":r||typeof t!="number"||t===0||Rr.hasOwnProperty(e)&&Rr[e]?(""+t).trim():t+"px"}function iu(e,t){e=e.style;for(var r in t)if(t.hasOwnProperty(r)){var o=r.indexOf("--")===0,a=ru(r,t[r],o);r==="float"&&(r="cssFloat"),o?e.setProperty(r,a):e[r]=a}}var gp=z({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function co(e,t){if(t){if(gp[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(s(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(s(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(s(61))}if(t.style!=null&&typeof t.style!="object")throw Error(s(62))}}function fo(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var ho=null;function po(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var mo=null,Jn=null,Xn=null;function su(e){if(e=Xr(e)){if(typeof mo!="function")throw Error(s(280));var t=e.stateNode;t&&(t=Yi(t),mo(e.stateNode,e.type,t))}}function ou(e){Jn?Xn?Xn.push(e):Xn=[e]:Jn=e}function au(){if(Jn){var e=Jn,t=Xn;if(Xn=Jn=null,su(e),t)for(e=0;e<t.length;e++)su(t[e])}}function lu(e,t){return e(t)}function uu(){}var go=!1;function cu(e,t,r){if(go)return e(t,r);go=!0;try{return lu(e,t,r)}finally{go=!1,(Jn!==null||Xn!==null)&&(uu(),au())}}function Ar(e,t){var r=e.stateNode;if(r===null)return null;var o=Yi(r);if(o===null)return null;r=o[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(o=!o.disabled)||(e=e.type,o=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!o;break e;default:e=!1}if(e)return null;if(r&&typeof r!="function")throw Error(s(231,t,typeof r));return r}var yo=!1;if(v)try{var Mr={};Object.defineProperty(Mr,"passive",{get:function(){yo=!0}}),window.addEventListener("test",Mr,Mr),window.removeEventListener("test",Mr,Mr)}catch{yo=!1}function yp(e,t,r,o,a,u,d,m,g){var E=Array.prototype.slice.call(arguments,3);try{t.apply(r,E)}catch(P){this.onError(P)}}var Lr=!1,Pi=null,Ni=!1,vo=null,vp={onError:function(e){Lr=!0,Pi=e}};function wp(e,t,r,o,a,u,d,m,g){Lr=!1,Pi=null,yp.apply(vp,arguments)}function _p(e,t,r,o,a,u,d,m,g){if(wp.apply(this,arguments),Lr){if(Lr){var E=Pi;Lr=!1,Pi=null}else throw Error(s(198));Ni||(Ni=!0,vo=E)}}function xn(e){var t=e,r=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(r=t.return),e=t.return;while(e)}return t.tag===3?r:null}function du(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function fu(e){if(xn(e)!==e)throw Error(s(188))}function kp(e){var t=e.alternate;if(!t){if(t=xn(e),t===null)throw Error(s(188));return t!==e?null:e}for(var r=e,o=t;;){var a=r.return;if(a===null)break;var u=a.alternate;if(u===null){if(o=a.return,o!==null){r=o;continue}break}if(a.child===u.child){for(u=a.child;u;){if(u===r)return fu(a),e;if(u===o)return fu(a),t;u=u.sibling}throw Error(s(188))}if(r.return!==o.return)r=a,o=u;else{for(var d=!1,m=a.child;m;){if(m===r){d=!0,r=a,o=u;break}if(m===o){d=!0,o=a,r=u;break}m=m.sibling}if(!d){for(m=u.child;m;){if(m===r){d=!0,r=u,o=a;break}if(m===o){d=!0,o=u,r=a;break}m=m.sibling}if(!d)throw Error(s(189))}}if(r.alternate!==o)throw Error(s(190))}if(r.tag!==3)throw Error(s(188));return r.stateNode.current===r?e:t}function hu(e){return e=kp(e),e!==null?pu(e):null}function pu(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=pu(e);if(t!==null)return t;e=e.sibling}return null}var mu=n.unstable_scheduleCallback,gu=n.unstable_cancelCallback,Sp=n.unstable_shouldYield,Ep=n.unstable_requestPaint,Ie=n.unstable_now,Ip=n.unstable_getCurrentPriorityLevel,wo=n.unstable_ImmediatePriority,yu=n.unstable_UserBlockingPriority,Ri=n.unstable_NormalPriority,Tp=n.unstable_LowPriority,vu=n.unstable_IdlePriority,Ai=null,Rt=null;function Cp(e){if(Rt&&typeof Rt.onCommitFiberRoot=="function")try{Rt.onCommitFiberRoot(Ai,e,void 0,(e.current.flags&128)===128)}catch{}}var _t=Math.clz32?Math.clz32:Np,xp=Math.log,Pp=Math.LN2;function Np(e){return e>>>=0,e===0?32:31-(xp(e)/Pp|0)|0}var Mi=64,Li=4194304;function Dr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Di(e,t){var r=e.pendingLanes;if(r===0)return 0;var o=0,a=e.suspendedLanes,u=e.pingedLanes,d=r&268435455;if(d!==0){var m=d&~a;m!==0?o=Dr(m):(u&=d,u!==0&&(o=Dr(u)))}else d=r&~a,d!==0?o=Dr(d):u!==0&&(o=Dr(u));if(o===0)return 0;if(t!==0&&t!==o&&(t&a)===0&&(a=o&-o,u=t&-t,a>=u||a===16&&(u&4194240)!==0))return t;if((o&4)!==0&&(o|=r&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=o;0<t;)r=31-_t(t),a=1<<r,o|=e[r],t&=~a;return o}function Rp(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Ap(e,t){for(var r=e.suspendedLanes,o=e.pingedLanes,a=e.expirationTimes,u=e.pendingLanes;0<u;){var d=31-_t(u),m=1<<d,g=a[d];g===-1?((m&r)===0||(m&o)!==0)&&(a[d]=Rp(m,t)):g<=t&&(e.expiredLanes|=m),u&=~m}}function _o(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function wu(){var e=Mi;return Mi<<=1,(Mi&4194240)===0&&(Mi=64),e}function ko(e){for(var t=[],r=0;31>r;r++)t.push(e);return t}function Or(e,t,r){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-_t(t),e[t]=r}function Mp(e,t){var r=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var o=e.eventTimes;for(e=e.expirationTimes;0<r;){var a=31-_t(r),u=1<<a;t[a]=0,o[a]=-1,e[a]=-1,r&=~u}}function So(e,t){var r=e.entangledLanes|=t;for(e=e.entanglements;r;){var o=31-_t(r),a=1<<o;a&t|e[o]&t&&(e[o]|=t),r&=~a}}var ue=0;function _u(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}var ku,Eo,Su,Eu,Iu,Io=!1,Oi=[],nn=null,rn=null,sn=null,jr=new Map,zr=new Map,on=[],Lp="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function Tu(e,t){switch(e){case"focusin":case"focusout":nn=null;break;case"dragenter":case"dragleave":rn=null;break;case"mouseover":case"mouseout":sn=null;break;case"pointerover":case"pointerout":jr.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":zr.delete(t.pointerId)}}function br(e,t,r,o,a,u){return e===null||e.nativeEvent!==u?(e={blockedOn:t,domEventName:r,eventSystemFlags:o,nativeEvent:u,targetContainers:[a]},t!==null&&(t=Xr(t),t!==null&&Eo(t)),e):(e.eventSystemFlags|=o,t=e.targetContainers,a!==null&&t.indexOf(a)===-1&&t.push(a),e)}function Dp(e,t,r,o,a){switch(t){case"focusin":return nn=br(nn,e,t,r,o,a),!0;case"dragenter":return rn=br(rn,e,t,r,o,a),!0;case"mouseover":return sn=br(sn,e,t,r,o,a),!0;case"pointerover":var u=a.pointerId;return jr.set(u,br(jr.get(u)||null,e,t,r,o,a)),!0;case"gotpointercapture":return u=a.pointerId,zr.set(u,br(zr.get(u)||null,e,t,r,o,a)),!0}return!1}function Cu(e){var t=Pn(e.target);if(t!==null){var r=xn(t);if(r!==null){if(t=r.tag,t===13){if(t=du(r),t!==null){e.blockedOn=t,Iu(e.priority,function(){Su(r)});return}}else if(t===3&&r.stateNode.current.memoizedState.isDehydrated){e.blockedOn=r.tag===3?r.stateNode.containerInfo:null;return}}}e.blockedOn=null}function ji(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var r=Co(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(r===null){r=e.nativeEvent;var o=new r.constructor(r.type,r);ho=o,r.target.dispatchEvent(o),ho=null}else return t=Xr(r),t!==null&&Eo(t),e.blockedOn=r,!1;t.shift()}return!0}function xu(e,t,r){ji(e)&&r.delete(t)}function Op(){Io=!1,nn!==null&&ji(nn)&&(nn=null),rn!==null&&ji(rn)&&(rn=null),sn!==null&&ji(sn)&&(sn=null),jr.forEach(xu),zr.forEach(xu)}function Ur(e,t){e.blockedOn===t&&(e.blockedOn=null,Io||(Io=!0,n.unstable_scheduleCallback(n.unstable_NormalPriority,Op)))}function Fr(e){function t(a){return Ur(a,e)}if(0<Oi.length){Ur(Oi[0],e);for(var r=1;r<Oi.length;r++){var o=Oi[r];o.blockedOn===e&&(o.blockedOn=null)}}for(nn!==null&&Ur(nn,e),rn!==null&&Ur(rn,e),sn!==null&&Ur(sn,e),jr.forEach(t),zr.forEach(t),r=0;r<on.length;r++)o=on[r],o.blockedOn===e&&(o.blockedOn=null);for(;0<on.length&&(r=on[0],r.blockedOn===null);)Cu(r),r.blockedOn===null&&on.shift()}var Zn=Ee.ReactCurrentBatchConfig,zi=!0;function jp(e,t,r,o){var a=ue,u=Zn.transition;Zn.transition=null;try{ue=1,To(e,t,r,o)}finally{ue=a,Zn.transition=u}}function zp(e,t,r,o){var a=ue,u=Zn.transition;Zn.transition=null;try{ue=4,To(e,t,r,o)}finally{ue=a,Zn.transition=u}}function To(e,t,r,o){if(zi){var a=Co(e,t,r,o);if(a===null)Vo(e,t,o,bi,r),Tu(e,o);else if(Dp(a,e,t,r,o))o.stopPropagation();else if(Tu(e,o),t&4&&-1<Lp.indexOf(e)){for(;a!==null;){var u=Xr(a);if(u!==null&&ku(u),u=Co(e,t,r,o),u===null&&Vo(e,t,o,bi,r),u===a)break;a=u}a!==null&&o.stopPropagation()}else Vo(e,t,o,null,r)}}var bi=null;function Co(e,t,r,o){if(bi=null,e=po(o),e=Pn(e),e!==null)if(t=xn(e),t===null)e=null;else if(r=t.tag,r===13){if(e=du(t),e!==null)return e;e=null}else if(r===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return bi=e,null}function Pu(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Ip()){case wo:return 1;case yu:return 4;case Ri:case Tp:return 16;case vu:return 536870912;default:return 16}default:return 16}}var an=null,xo=null,Ui=null;function Nu(){if(Ui)return Ui;var e,t=xo,r=t.length,o,a="value"in an?an.value:an.textContent,u=a.length;for(e=0;e<r&&t[e]===a[e];e++);var d=r-e;for(o=1;o<=d&&t[r-o]===a[u-o];o++);return Ui=a.slice(e,1<o?1-o:void 0)}function Fi(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Bi(){return!0}function Ru(){return!1}function it(e){function t(r,o,a,u,d){this._reactName=r,this._targetInst=a,this.type=o,this.nativeEvent=u,this.target=d,this.currentTarget=null;for(var m in e)e.hasOwnProperty(m)&&(r=e[m],this[m]=r?r(u):u[m]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?Bi:Ru,this.isPropagationStopped=Ru,this}return z(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var r=this.nativeEvent;r&&(r.preventDefault?r.preventDefault():typeof r.returnValue!="unknown"&&(r.returnValue=!1),this.isDefaultPrevented=Bi)},stopPropagation:function(){var r=this.nativeEvent;r&&(r.stopPropagation?r.stopPropagation():typeof r.cancelBubble!="unknown"&&(r.cancelBubble=!0),this.isPropagationStopped=Bi)},persist:function(){},isPersistent:Bi}),t}var er={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Po=it(er),Br=z({},er,{view:0,detail:0}),bp=it(Br),No,Ro,$r,$i=z({},Br,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Mo,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==$r&&($r&&e.type==="mousemove"?(No=e.screenX-$r.screenX,Ro=e.screenY-$r.screenY):Ro=No=0,$r=e),No)},movementY:function(e){return"movementY"in e?e.movementY:Ro}}),Au=it($i),Up=z({},$i,{dataTransfer:0}),Fp=it(Up),Bp=z({},Br,{relatedTarget:0}),Ao=it(Bp),$p=z({},er,{animationName:0,elapsedTime:0,pseudoElement:0}),Vp=it($p),Hp=z({},er,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Wp=it(Hp),Gp=z({},er,{data:0}),Mu=it(Gp),Kp={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},qp={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Qp={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Yp(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Qp[e])?!!t[e]:!1}function Mo(){return Yp}var Jp=z({},Br,{key:function(e){if(e.key){var t=Kp[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Fi(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?qp[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Mo,charCode:function(e){return e.type==="keypress"?Fi(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Fi(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Xp=it(Jp),Zp=z({},$i,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Lu=it(Zp),em=z({},Br,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Mo}),tm=it(em),nm=z({},er,{propertyName:0,elapsedTime:0,pseudoElement:0}),rm=it(nm),im=z({},$i,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),sm=it(im),om=[9,13,27,32],Lo=v&&"CompositionEvent"in window,Vr=null;v&&"documentMode"in document&&(Vr=document.documentMode);var am=v&&"TextEvent"in window&&!Vr,Du=v&&(!Lo||Vr&&8<Vr&&11>=Vr),Ou=" ",ju=!1;function zu(e,t){switch(e){case"keyup":return om.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function bu(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var tr=!1;function lm(e,t){switch(e){case"compositionend":return bu(t);case"keypress":return t.which!==32?null:(ju=!0,Ou);case"textInput":return e=t.data,e===Ou&&ju?null:e;default:return null}}function um(e,t){if(tr)return e==="compositionend"||!Lo&&zu(e,t)?(e=Nu(),Ui=xo=an=null,tr=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return Du&&t.locale!=="ko"?null:t.data;default:return null}}var cm={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Uu(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!cm[e.type]:t==="textarea"}function Fu(e,t,r,o){ou(o),t=Ki(t,"onChange"),0<t.length&&(r=new Po("onChange","change",null,r,o),e.push({event:r,listeners:t}))}var Hr=null,Wr=null;function dm(e){ic(e,0)}function Vi(e){var t=or(e);if(ql(t))return e}function fm(e,t){if(e==="change")return t}var Bu=!1;if(v){var Do;if(v){var Oo="oninput"in document;if(!Oo){var $u=document.createElement("div");$u.setAttribute("oninput","return;"),Oo=typeof $u.oninput=="function"}Do=Oo}else Do=!1;Bu=Do&&(!document.documentMode||9<document.documentMode)}function Vu(){Hr&&(Hr.detachEvent("onpropertychange",Hu),Wr=Hr=null)}function Hu(e){if(e.propertyName==="value"&&Vi(Wr)){var t=[];Fu(t,Wr,e,po(e)),cu(dm,t)}}function hm(e,t,r){e==="focusin"?(Vu(),Hr=t,Wr=r,Hr.attachEvent("onpropertychange",Hu)):e==="focusout"&&Vu()}function pm(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Vi(Wr)}function mm(e,t){if(e==="click")return Vi(t)}function gm(e,t){if(e==="input"||e==="change")return Vi(t)}function ym(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var kt=typeof Object.is=="function"?Object.is:ym;function Gr(e,t){if(kt(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var r=Object.keys(e),o=Object.keys(t);if(r.length!==o.length)return!1;for(o=0;o<r.length;o++){var a=r[o];if(!w.call(t,a)||!kt(e[a],t[a]))return!1}return!0}function Wu(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Gu(e,t){var r=Wu(e);e=0;for(var o;r;){if(r.nodeType===3){if(o=e+r.textContent.length,e<=t&&o>=t)return{node:r,offset:t-e};e=o}e:{for(;r;){if(r.nextSibling){r=r.nextSibling;break e}r=r.parentNode}r=void 0}r=Wu(r)}}function Ku(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Ku(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function qu(){for(var e=window,t=Ci();t instanceof e.HTMLIFrameElement;){try{var r=typeof t.contentWindow.location.href=="string"}catch{r=!1}if(r)e=t.contentWindow;else break;t=Ci(e.document)}return t}function jo(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function vm(e){var t=qu(),r=e.focusedElem,o=e.selectionRange;if(t!==r&&r&&r.ownerDocument&&Ku(r.ownerDocument.documentElement,r)){if(o!==null&&jo(r)){if(t=o.start,e=o.end,e===void 0&&(e=t),"selectionStart"in r)r.selectionStart=t,r.selectionEnd=Math.min(e,r.value.length);else if(e=(t=r.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var a=r.textContent.length,u=Math.min(o.start,a);o=o.end===void 0?u:Math.min(o.end,a),!e.extend&&u>o&&(a=o,o=u,u=a),a=Gu(r,u);var d=Gu(r,o);a&&d&&(e.rangeCount!==1||e.anchorNode!==a.node||e.anchorOffset!==a.offset||e.focusNode!==d.node||e.focusOffset!==d.offset)&&(t=t.createRange(),t.setStart(a.node,a.offset),e.removeAllRanges(),u>o?(e.addRange(t),e.extend(d.node,d.offset)):(t.setEnd(d.node,d.offset),e.addRange(t)))}}for(t=[],e=r;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof r.focus=="function"&&r.focus(),r=0;r<t.length;r++)e=t[r],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var wm=v&&"documentMode"in document&&11>=document.documentMode,nr=null,zo=null,Kr=null,bo=!1;function Qu(e,t,r){var o=r.window===r?r.document:r.nodeType===9?r:r.ownerDocument;bo||nr==null||nr!==Ci(o)||(o=nr,"selectionStart"in o&&jo(o)?o={start:o.selectionStart,end:o.selectionEnd}:(o=(o.ownerDocument&&o.ownerDocument.defaultView||window).getSelection(),o={anchorNode:o.anchorNode,anchorOffset:o.anchorOffset,focusNode:o.focusNode,focusOffset:o.focusOffset}),Kr&&Gr(Kr,o)||(Kr=o,o=Ki(zo,"onSelect"),0<o.length&&(t=new Po("onSelect","select",null,t,r),e.push({event:t,listeners:o}),t.target=nr)))}function Hi(e,t){var r={};return r[e.toLowerCase()]=t.toLowerCase(),r["Webkit"+e]="webkit"+t,r["Moz"+e]="moz"+t,r}var rr={animationend:Hi("Animation","AnimationEnd"),animationiteration:Hi("Animation","AnimationIteration"),animationstart:Hi("Animation","AnimationStart"),transitionend:Hi("Transition","TransitionEnd")},Uo={},Yu={};v&&(Yu=document.createElement("div").style,"AnimationEvent"in window||(delete rr.animationend.animation,delete rr.animationiteration.animation,delete rr.animationstart.animation),"TransitionEvent"in window||delete rr.transitionend.transition);function Wi(e){if(Uo[e])return Uo[e];if(!rr[e])return e;var t=rr[e],r;for(r in t)if(t.hasOwnProperty(r)&&r in Yu)return Uo[e]=t[r];return e}var Ju=Wi("animationend"),Xu=Wi("animationiteration"),Zu=Wi("animationstart"),ec=Wi("transitionend"),tc=new Map,nc="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function ln(e,t){tc.set(e,t),f(t,[e])}for(var Fo=0;Fo<nc.length;Fo++){var Bo=nc[Fo],_m=Bo.toLowerCase(),km=Bo[0].toUpperCase()+Bo.slice(1);ln(_m,"on"+km)}ln(Ju,"onAnimationEnd"),ln(Xu,"onAnimationIteration"),ln(Zu,"onAnimationStart"),ln("dblclick","onDoubleClick"),ln("focusin","onFocus"),ln("focusout","onBlur"),ln(ec,"onTransitionEnd"),h("onMouseEnter",["mouseout","mouseover"]),h("onMouseLeave",["mouseout","mouseover"]),h("onPointerEnter",["pointerout","pointerover"]),h("onPointerLeave",["pointerout","pointerover"]),f("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),f("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),f("onBeforeInput",["compositionend","keypress","textInput","paste"]),f("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),f("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),f("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var qr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Sm=new Set("cancel close invalid load scroll toggle".split(" ").concat(qr));function rc(e,t,r){var o=e.type||"unknown-event";e.currentTarget=r,_p(o,t,void 0,e),e.currentTarget=null}function ic(e,t){t=(t&4)!==0;for(var r=0;r<e.length;r++){var o=e[r],a=o.event;o=o.listeners;e:{var u=void 0;if(t)for(var d=o.length-1;0<=d;d--){var m=o[d],g=m.instance,E=m.currentTarget;if(m=m.listener,g!==u&&a.isPropagationStopped())break e;rc(a,m,E),u=g}else for(d=0;d<o.length;d++){if(m=o[d],g=m.instance,E=m.currentTarget,m=m.listener,g!==u&&a.isPropagationStopped())break e;rc(a,m,E),u=g}}}if(Ni)throw e=vo,Ni=!1,vo=null,e}function pe(e,t){var r=t[Qo];r===void 0&&(r=t[Qo]=new Set);var o=e+"__bubble";r.has(o)||(sc(t,e,2,!1),r.add(o))}function $o(e,t,r){var o=0;t&&(o|=4),sc(r,e,o,t)}var Gi="_reactListening"+Math.random().toString(36).slice(2);function Qr(e){if(!e[Gi]){e[Gi]=!0,l.forEach(function(r){r!=="selectionchange"&&(Sm.has(r)||$o(r,!1,e),$o(r,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Gi]||(t[Gi]=!0,$o("selectionchange",!1,t))}}function sc(e,t,r,o){switch(Pu(t)){case 1:var a=jp;break;case 4:a=zp;break;default:a=To}r=a.bind(null,t,r,e),a=void 0,!yo||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(a=!0),o?a!==void 0?e.addEventListener(t,r,{capture:!0,passive:a}):e.addEventListener(t,r,!0):a!==void 0?e.addEventListener(t,r,{passive:a}):e.addEventListener(t,r,!1)}function Vo(e,t,r,o,a){var u=o;if((t&1)===0&&(t&2)===0&&o!==null)e:for(;;){if(o===null)return;var d=o.tag;if(d===3||d===4){var m=o.stateNode.containerInfo;if(m===a||m.nodeType===8&&m.parentNode===a)break;if(d===4)for(d=o.return;d!==null;){var g=d.tag;if((g===3||g===4)&&(g=d.stateNode.containerInfo,g===a||g.nodeType===8&&g.parentNode===a))return;d=d.return}for(;m!==null;){if(d=Pn(m),d===null)return;if(g=d.tag,g===5||g===6){o=u=d;continue e}m=m.parentNode}}o=o.return}cu(function(){var E=u,P=po(r),N=[];e:{var C=tc.get(e);if(C!==void 0){var D=Po,b=e;switch(e){case"keypress":if(Fi(r)===0)break e;case"keydown":case"keyup":D=Xp;break;case"focusin":b="focus",D=Ao;break;case"focusout":b="blur",D=Ao;break;case"beforeblur":case"afterblur":D=Ao;break;case"click":if(r.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":D=Au;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":D=Fp;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":D=tm;break;case Ju:case Xu:case Zu:D=Vp;break;case ec:D=rm;break;case"scroll":D=bp;break;case"wheel":D=sm;break;case"copy":case"cut":case"paste":D=Wp;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":D=Lu}var U=(t&4)!==0,Te=!U&&e==="scroll",k=U?C!==null?C+"Capture":null:C;U=[];for(var y=E,S;y!==null;){S=y;var R=S.stateNode;if(S.tag===5&&R!==null&&(S=R,k!==null&&(R=Ar(y,k),R!=null&&U.push(Yr(y,R,S)))),Te)break;y=y.return}0<U.length&&(C=new D(C,b,null,r,P),N.push({event:C,listeners:U}))}}if((t&7)===0){e:{if(C=e==="mouseover"||e==="pointerover",D=e==="mouseout"||e==="pointerout",C&&r!==ho&&(b=r.relatedTarget||r.fromElement)&&(Pn(b)||b[$t]))break e;if((D||C)&&(C=P.window===P?P:(C=P.ownerDocument)?C.defaultView||C.parentWindow:window,D?(b=r.relatedTarget||r.toElement,D=E,b=b?Pn(b):null,b!==null&&(Te=xn(b),b!==Te||b.tag!==5&&b.tag!==6)&&(b=null)):(D=null,b=E),D!==b)){if(U=Au,R="onMouseLeave",k="onMouseEnter",y="mouse",(e==="pointerout"||e==="pointerover")&&(U=Lu,R="onPointerLeave",k="onPointerEnter",y="pointer"),Te=D==null?C:or(D),S=b==null?C:or(b),C=new U(R,y+"leave",D,r,P),C.target=Te,C.relatedTarget=S,R=null,Pn(P)===E&&(U=new U(k,y+"enter",b,r,P),U.target=S,U.relatedTarget=Te,R=U),Te=R,D&&b)t:{for(U=D,k=b,y=0,S=U;S;S=ir(S))y++;for(S=0,R=k;R;R=ir(R))S++;for(;0<y-S;)U=ir(U),y--;for(;0<S-y;)k=ir(k),S--;for(;y--;){if(U===k||k!==null&&U===k.alternate)break t;U=ir(U),k=ir(k)}U=null}else U=null;D!==null&&oc(N,C,D,U,!1),b!==null&&Te!==null&&oc(N,Te,b,U,!0)}}e:{if(C=E?or(E):window,D=C.nodeName&&C.nodeName.toLowerCase(),D==="select"||D==="input"&&C.type==="file")var F=fm;else if(Uu(C))if(Bu)F=gm;else{F=pm;var V=hm}else(D=C.nodeName)&&D.toLowerCase()==="input"&&(C.type==="checkbox"||C.type==="radio")&&(F=mm);if(F&&(F=F(e,E))){Fu(N,F,r,P);break e}V&&V(e,C,E),e==="focusout"&&(V=C._wrapperState)&&V.controlled&&C.type==="number"&&ao(C,"number",C.value)}switch(V=E?or(E):window,e){case"focusin":(Uu(V)||V.contentEditable==="true")&&(nr=V,zo=E,Kr=null);break;case"focusout":Kr=zo=nr=null;break;case"mousedown":bo=!0;break;case"contextmenu":case"mouseup":case"dragend":bo=!1,Qu(N,r,P);break;case"selectionchange":if(wm)break;case"keydown":case"keyup":Qu(N,r,P)}var H;if(Lo)e:{switch(e){case"compositionstart":var G="onCompositionStart";break e;case"compositionend":G="onCompositionEnd";break e;case"compositionupdate":G="onCompositionUpdate";break e}G=void 0}else tr?zu(e,r)&&(G="onCompositionEnd"):e==="keydown"&&r.keyCode===229&&(G="onCompositionStart");G&&(Du&&r.locale!=="ko"&&(tr||G!=="onCompositionStart"?G==="onCompositionEnd"&&tr&&(H=Nu()):(an=P,xo="value"in an?an.value:an.textContent,tr=!0)),V=Ki(E,G),0<V.length&&(G=new Mu(G,e,null,r,P),N.push({event:G,listeners:V}),H?G.data=H:(H=bu(r),H!==null&&(G.data=H)))),(H=am?lm(e,r):um(e,r))&&(E=Ki(E,"onBeforeInput"),0<E.length&&(P=new Mu("onBeforeInput","beforeinput",null,r,P),N.push({event:P,listeners:E}),P.data=H))}ic(N,t)})}function Yr(e,t,r){return{instance:e,listener:t,currentTarget:r}}function Ki(e,t){for(var r=t+"Capture",o=[];e!==null;){var a=e,u=a.stateNode;a.tag===5&&u!==null&&(a=u,u=Ar(e,r),u!=null&&o.unshift(Yr(e,u,a)),u=Ar(e,t),u!=null&&o.push(Yr(e,u,a))),e=e.return}return o}function ir(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function oc(e,t,r,o,a){for(var u=t._reactName,d=[];r!==null&&r!==o;){var m=r,g=m.alternate,E=m.stateNode;if(g!==null&&g===o)break;m.tag===5&&E!==null&&(m=E,a?(g=Ar(r,u),g!=null&&d.unshift(Yr(r,g,m))):a||(g=Ar(r,u),g!=null&&d.push(Yr(r,g,m)))),r=r.return}d.length!==0&&e.push({event:t,listeners:d})}var Em=/\r\n?/g,Im=/\u0000|\uFFFD/g;function ac(e){return(typeof e=="string"?e:""+e).replace(Em,`
`).replace(Im,"")}function qi(e,t,r){if(t=ac(t),ac(e)!==t&&r)throw Error(s(425))}function Qi(){}var Ho=null,Wo=null;function Go(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Ko=typeof setTimeout=="function"?setTimeout:void 0,Tm=typeof clearTimeout=="function"?clearTimeout:void 0,lc=typeof Promise=="function"?Promise:void 0,Cm=typeof queueMicrotask=="function"?queueMicrotask:typeof lc<"u"?function(e){return lc.resolve(null).then(e).catch(xm)}:Ko;function xm(e){setTimeout(function(){throw e})}function qo(e,t){var r=t,o=0;do{var a=r.nextSibling;if(e.removeChild(r),a&&a.nodeType===8)if(r=a.data,r==="/$"){if(o===0){e.removeChild(a),Fr(t);return}o--}else r!=="$"&&r!=="$?"&&r!=="$!"||o++;r=a}while(r);Fr(t)}function un(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function uc(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var r=e.data;if(r==="$"||r==="$!"||r==="$?"){if(t===0)return e;t--}else r==="/$"&&t++}e=e.previousSibling}return null}var sr=Math.random().toString(36).slice(2),At="__reactFiber$"+sr,Jr="__reactProps$"+sr,$t="__reactContainer$"+sr,Qo="__reactEvents$"+sr,Pm="__reactListeners$"+sr,Nm="__reactHandles$"+sr;function Pn(e){var t=e[At];if(t)return t;for(var r=e.parentNode;r;){if(t=r[$t]||r[At]){if(r=t.alternate,t.child!==null||r!==null&&r.child!==null)for(e=uc(e);e!==null;){if(r=e[At])return r;e=uc(e)}return t}e=r,r=e.parentNode}return null}function Xr(e){return e=e[At]||e[$t],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function or(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(s(33))}function Yi(e){return e[Jr]||null}var Yo=[],ar=-1;function cn(e){return{current:e}}function me(e){0>ar||(e.current=Yo[ar],Yo[ar]=null,ar--)}function fe(e,t){ar++,Yo[ar]=e.current,e.current=t}var dn={},be=cn(dn),qe=cn(!1),Nn=dn;function lr(e,t){var r=e.type.contextTypes;if(!r)return dn;var o=e.stateNode;if(o&&o.__reactInternalMemoizedUnmaskedChildContext===t)return o.__reactInternalMemoizedMaskedChildContext;var a={},u;for(u in r)a[u]=t[u];return o&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=a),a}function Qe(e){return e=e.childContextTypes,e!=null}function Ji(){me(qe),me(be)}function cc(e,t,r){if(be.current!==dn)throw Error(s(168));fe(be,t),fe(qe,r)}function dc(e,t,r){var o=e.stateNode;if(t=t.childContextTypes,typeof o.getChildContext!="function")return r;o=o.getChildContext();for(var a in o)if(!(a in t))throw Error(s(108,de(e)||"Unknown",a));return z({},r,o)}function Xi(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||dn,Nn=be.current,fe(be,e),fe(qe,qe.current),!0}function fc(e,t,r){var o=e.stateNode;if(!o)throw Error(s(169));r?(e=dc(e,t,Nn),o.__reactInternalMemoizedMergedChildContext=e,me(qe),me(be),fe(be,e)):me(qe),fe(qe,r)}var Vt=null,Zi=!1,Jo=!1;function hc(e){Vt===null?Vt=[e]:Vt.push(e)}function Rm(e){Zi=!0,hc(e)}function fn(){if(!Jo&&Vt!==null){Jo=!0;var e=0,t=ue;try{var r=Vt;for(ue=1;e<r.length;e++){var o=r[e];do o=o(!0);while(o!==null)}Vt=null,Zi=!1}catch(a){throw Vt!==null&&(Vt=Vt.slice(e+1)),mu(wo,fn),a}finally{ue=t,Jo=!1}}return null}var ur=[],cr=0,es=null,ts=0,ut=[],ct=0,Rn=null,Ht=1,Wt="";function An(e,t){ur[cr++]=ts,ur[cr++]=es,es=e,ts=t}function pc(e,t,r){ut[ct++]=Ht,ut[ct++]=Wt,ut[ct++]=Rn,Rn=e;var o=Ht;e=Wt;var a=32-_t(o)-1;o&=~(1<<a),r+=1;var u=32-_t(t)+a;if(30<u){var d=a-a%5;u=(o&(1<<d)-1).toString(32),o>>=d,a-=d,Ht=1<<32-_t(t)+a|r<<a|o,Wt=u+e}else Ht=1<<u|r<<a|o,Wt=e}function Xo(e){e.return!==null&&(An(e,1),pc(e,1,0))}function Zo(e){for(;e===es;)es=ur[--cr],ur[cr]=null,ts=ur[--cr],ur[cr]=null;for(;e===Rn;)Rn=ut[--ct],ut[ct]=null,Wt=ut[--ct],ut[ct]=null,Ht=ut[--ct],ut[ct]=null}var st=null,ot=null,ye=!1,St=null;function mc(e,t){var r=pt(5,null,null,0);r.elementType="DELETED",r.stateNode=t,r.return=e,t=e.deletions,t===null?(e.deletions=[r],e.flags|=16):t.push(r)}function gc(e,t){switch(e.tag){case 5:var r=e.type;return t=t.nodeType!==1||r.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,st=e,ot=un(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,st=e,ot=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(r=Rn!==null?{id:Ht,overflow:Wt}:null,e.memoizedState={dehydrated:t,treeContext:r,retryLane:1073741824},r=pt(18,null,null,0),r.stateNode=t,r.return=e,e.child=r,st=e,ot=null,!0):!1;default:return!1}}function ea(e){return(e.mode&1)!==0&&(e.flags&128)===0}function ta(e){if(ye){var t=ot;if(t){var r=t;if(!gc(e,t)){if(ea(e))throw Error(s(418));t=un(r.nextSibling);var o=st;t&&gc(e,t)?mc(o,r):(e.flags=e.flags&-4097|2,ye=!1,st=e)}}else{if(ea(e))throw Error(s(418));e.flags=e.flags&-4097|2,ye=!1,st=e}}}function yc(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;st=e}function ns(e){if(e!==st)return!1;if(!ye)return yc(e),ye=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!Go(e.type,e.memoizedProps)),t&&(t=ot)){if(ea(e))throw vc(),Error(s(418));for(;t;)mc(e,t),t=un(t.nextSibling)}if(yc(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(s(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var r=e.data;if(r==="/$"){if(t===0){ot=un(e.nextSibling);break e}t--}else r!=="$"&&r!=="$!"&&r!=="$?"||t++}e=e.nextSibling}ot=null}}else ot=st?un(e.stateNode.nextSibling):null;return!0}function vc(){for(var e=ot;e;)e=un(e.nextSibling)}function dr(){ot=st=null,ye=!1}function na(e){St===null?St=[e]:St.push(e)}var Am=Ee.ReactCurrentBatchConfig;function Zr(e,t,r){if(e=r.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(r._owner){if(r=r._owner,r){if(r.tag!==1)throw Error(s(309));var o=r.stateNode}if(!o)throw Error(s(147,e));var a=o,u=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===u?t.ref:(t=function(d){var m=a.refs;d===null?delete m[u]:m[u]=d},t._stringRef=u,t)}if(typeof e!="string")throw Error(s(284));if(!r._owner)throw Error(s(290,e))}return e}function rs(e,t){throw e=Object.prototype.toString.call(t),Error(s(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function wc(e){var t=e._init;return t(e._payload)}function _c(e){function t(k,y){if(e){var S=k.deletions;S===null?(k.deletions=[y],k.flags|=16):S.push(y)}}function r(k,y){if(!e)return null;for(;y!==null;)t(k,y),y=y.sibling;return null}function o(k,y){for(k=new Map;y!==null;)y.key!==null?k.set(y.key,y):k.set(y.index,y),y=y.sibling;return k}function a(k,y){return k=_n(k,y),k.index=0,k.sibling=null,k}function u(k,y,S){return k.index=S,e?(S=k.alternate,S!==null?(S=S.index,S<y?(k.flags|=2,y):S):(k.flags|=2,y)):(k.flags|=1048576,y)}function d(k){return e&&k.alternate===null&&(k.flags|=2),k}function m(k,y,S,R){return y===null||y.tag!==6?(y=Ka(S,k.mode,R),y.return=k,y):(y=a(y,S),y.return=k,y)}function g(k,y,S,R){var F=S.type;return F===Oe?P(k,y,S.props.children,R,S.key):y!==null&&(y.elementType===F||typeof F=="object"&&F!==null&&F.$$typeof===Ke&&wc(F)===y.type)?(R=a(y,S.props),R.ref=Zr(k,y,S),R.return=k,R):(R=xs(S.type,S.key,S.props,null,k.mode,R),R.ref=Zr(k,y,S),R.return=k,R)}function E(k,y,S,R){return y===null||y.tag!==4||y.stateNode.containerInfo!==S.containerInfo||y.stateNode.implementation!==S.implementation?(y=qa(S,k.mode,R),y.return=k,y):(y=a(y,S.children||[]),y.return=k,y)}function P(k,y,S,R,F){return y===null||y.tag!==7?(y=Un(S,k.mode,R,F),y.return=k,y):(y=a(y,S),y.return=k,y)}function N(k,y,S){if(typeof y=="string"&&y!==""||typeof y=="number")return y=Ka(""+y,k.mode,S),y.return=k,y;if(typeof y=="object"&&y!==null){switch(y.$$typeof){case nt:return S=xs(y.type,y.key,y.props,null,k.mode,S),S.ref=Zr(k,null,y),S.return=k,S;case Ce:return y=qa(y,k.mode,S),y.return=k,y;case Ke:var R=y._init;return N(k,R(y._payload),S)}if(Pr(y)||W(y))return y=Un(y,k.mode,S,null),y.return=k,y;rs(k,y)}return null}function C(k,y,S,R){var F=y!==null?y.key:null;if(typeof S=="string"&&S!==""||typeof S=="number")return F!==null?null:m(k,y,""+S,R);if(typeof S=="object"&&S!==null){switch(S.$$typeof){case nt:return S.key===F?g(k,y,S,R):null;case Ce:return S.key===F?E(k,y,S,R):null;case Ke:return F=S._init,C(k,y,F(S._payload),R)}if(Pr(S)||W(S))return F!==null?null:P(k,y,S,R,null);rs(k,S)}return null}function D(k,y,S,R,F){if(typeof R=="string"&&R!==""||typeof R=="number")return k=k.get(S)||null,m(y,k,""+R,F);if(typeof R=="object"&&R!==null){switch(R.$$typeof){case nt:return k=k.get(R.key===null?S:R.key)||null,g(y,k,R,F);case Ce:return k=k.get(R.key===null?S:R.key)||null,E(y,k,R,F);case Ke:var V=R._init;return D(k,y,S,V(R._payload),F)}if(Pr(R)||W(R))return k=k.get(S)||null,P(y,k,R,F,null);rs(y,R)}return null}function b(k,y,S,R){for(var F=null,V=null,H=y,G=y=0,Le=null;H!==null&&G<S.length;G++){H.index>G?(Le=H,H=null):Le=H.sibling;var oe=C(k,H,S[G],R);if(oe===null){H===null&&(H=Le);break}e&&H&&oe.alternate===null&&t(k,H),y=u(oe,y,G),V===null?F=oe:V.sibling=oe,V=oe,H=Le}if(G===S.length)return r(k,H),ye&&An(k,G),F;if(H===null){for(;G<S.length;G++)H=N(k,S[G],R),H!==null&&(y=u(H,y,G),V===null?F=H:V.sibling=H,V=H);return ye&&An(k,G),F}for(H=o(k,H);G<S.length;G++)Le=D(H,k,G,S[G],R),Le!==null&&(e&&Le.alternate!==null&&H.delete(Le.key===null?G:Le.key),y=u(Le,y,G),V===null?F=Le:V.sibling=Le,V=Le);return e&&H.forEach(function(kn){return t(k,kn)}),ye&&An(k,G),F}function U(k,y,S,R){var F=W(S);if(typeof F!="function")throw Error(s(150));if(S=F.call(S),S==null)throw Error(s(151));for(var V=F=null,H=y,G=y=0,Le=null,oe=S.next();H!==null&&!oe.done;G++,oe=S.next()){H.index>G?(Le=H,H=null):Le=H.sibling;var kn=C(k,H,oe.value,R);if(kn===null){H===null&&(H=Le);break}e&&H&&kn.alternate===null&&t(k,H),y=u(kn,y,G),V===null?F=kn:V.sibling=kn,V=kn,H=Le}if(oe.done)return r(k,H),ye&&An(k,G),F;if(H===null){for(;!oe.done;G++,oe=S.next())oe=N(k,oe.value,R),oe!==null&&(y=u(oe,y,G),V===null?F=oe:V.sibling=oe,V=oe);return ye&&An(k,G),F}for(H=o(k,H);!oe.done;G++,oe=S.next())oe=D(H,k,G,oe.value,R),oe!==null&&(e&&oe.alternate!==null&&H.delete(oe.key===null?G:oe.key),y=u(oe,y,G),V===null?F=oe:V.sibling=oe,V=oe);return e&&H.forEach(function(cg){return t(k,cg)}),ye&&An(k,G),F}function Te(k,y,S,R){if(typeof S=="object"&&S!==null&&S.type===Oe&&S.key===null&&(S=S.props.children),typeof S=="object"&&S!==null){switch(S.$$typeof){case nt:e:{for(var F=S.key,V=y;V!==null;){if(V.key===F){if(F=S.type,F===Oe){if(V.tag===7){r(k,V.sibling),y=a(V,S.props.children),y.return=k,k=y;break e}}else if(V.elementType===F||typeof F=="object"&&F!==null&&F.$$typeof===Ke&&wc(F)===V.type){r(k,V.sibling),y=a(V,S.props),y.ref=Zr(k,V,S),y.return=k,k=y;break e}r(k,V);break}else t(k,V);V=V.sibling}S.type===Oe?(y=Un(S.props.children,k.mode,R,S.key),y.return=k,k=y):(R=xs(S.type,S.key,S.props,null,k.mode,R),R.ref=Zr(k,y,S),R.return=k,k=R)}return d(k);case Ce:e:{for(V=S.key;y!==null;){if(y.key===V)if(y.tag===4&&y.stateNode.containerInfo===S.containerInfo&&y.stateNode.implementation===S.implementation){r(k,y.sibling),y=a(y,S.children||[]),y.return=k,k=y;break e}else{r(k,y);break}else t(k,y);y=y.sibling}y=qa(S,k.mode,R),y.return=k,k=y}return d(k);case Ke:return V=S._init,Te(k,y,V(S._payload),R)}if(Pr(S))return b(k,y,S,R);if(W(S))return U(k,y,S,R);rs(k,S)}return typeof S=="string"&&S!==""||typeof S=="number"?(S=""+S,y!==null&&y.tag===6?(r(k,y.sibling),y=a(y,S),y.return=k,k=y):(r(k,y),y=Ka(S,k.mode,R),y.return=k,k=y),d(k)):r(k,y)}return Te}var fr=_c(!0),kc=_c(!1),is=cn(null),ss=null,hr=null,ra=null;function ia(){ra=hr=ss=null}function sa(e){var t=is.current;me(is),e._currentValue=t}function oa(e,t,r){for(;e!==null;){var o=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,o!==null&&(o.childLanes|=t)):o!==null&&(o.childLanes&t)!==t&&(o.childLanes|=t),e===r)break;e=e.return}}function pr(e,t){ss=e,ra=hr=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&t)!==0&&(Ye=!0),e.firstContext=null)}function dt(e){var t=e._currentValue;if(ra!==e)if(e={context:e,memoizedValue:t,next:null},hr===null){if(ss===null)throw Error(s(308));hr=e,ss.dependencies={lanes:0,firstContext:e}}else hr=hr.next=e;return t}var Mn=null;function aa(e){Mn===null?Mn=[e]:Mn.push(e)}function Sc(e,t,r,o){var a=t.interleaved;return a===null?(r.next=r,aa(t)):(r.next=a.next,a.next=r),t.interleaved=r,Gt(e,o)}function Gt(e,t){e.lanes|=t;var r=e.alternate;for(r!==null&&(r.lanes|=t),r=e,e=e.return;e!==null;)e.childLanes|=t,r=e.alternate,r!==null&&(r.childLanes|=t),r=e,e=e.return;return r.tag===3?r.stateNode:null}var hn=!1;function la(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Ec(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Kt(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function pn(e,t,r){var o=e.updateQueue;if(o===null)return null;if(o=o.shared,(re&2)!==0){var a=o.pending;return a===null?t.next=t:(t.next=a.next,a.next=t),o.pending=t,Gt(e,r)}return a=o.interleaved,a===null?(t.next=t,aa(o)):(t.next=a.next,a.next=t),o.interleaved=t,Gt(e,r)}function os(e,t,r){if(t=t.updateQueue,t!==null&&(t=t.shared,(r&4194240)!==0)){var o=t.lanes;o&=e.pendingLanes,r|=o,t.lanes=r,So(e,r)}}function Ic(e,t){var r=e.updateQueue,o=e.alternate;if(o!==null&&(o=o.updateQueue,r===o)){var a=null,u=null;if(r=r.firstBaseUpdate,r!==null){do{var d={eventTime:r.eventTime,lane:r.lane,tag:r.tag,payload:r.payload,callback:r.callback,next:null};u===null?a=u=d:u=u.next=d,r=r.next}while(r!==null);u===null?a=u=t:u=u.next=t}else a=u=t;r={baseState:o.baseState,firstBaseUpdate:a,lastBaseUpdate:u,shared:o.shared,effects:o.effects},e.updateQueue=r;return}e=r.lastBaseUpdate,e===null?r.firstBaseUpdate=t:e.next=t,r.lastBaseUpdate=t}function as(e,t,r,o){var a=e.updateQueue;hn=!1;var u=a.firstBaseUpdate,d=a.lastBaseUpdate,m=a.shared.pending;if(m!==null){a.shared.pending=null;var g=m,E=g.next;g.next=null,d===null?u=E:d.next=E,d=g;var P=e.alternate;P!==null&&(P=P.updateQueue,m=P.lastBaseUpdate,m!==d&&(m===null?P.firstBaseUpdate=E:m.next=E,P.lastBaseUpdate=g))}if(u!==null){var N=a.baseState;d=0,P=E=g=null,m=u;do{var C=m.lane,D=m.eventTime;if((o&C)===C){P!==null&&(P=P.next={eventTime:D,lane:0,tag:m.tag,payload:m.payload,callback:m.callback,next:null});e:{var b=e,U=m;switch(C=t,D=r,U.tag){case 1:if(b=U.payload,typeof b=="function"){N=b.call(D,N,C);break e}N=b;break e;case 3:b.flags=b.flags&-65537|128;case 0:if(b=U.payload,C=typeof b=="function"?b.call(D,N,C):b,C==null)break e;N=z({},N,C);break e;case 2:hn=!0}}m.callback!==null&&m.lane!==0&&(e.flags|=64,C=a.effects,C===null?a.effects=[m]:C.push(m))}else D={eventTime:D,lane:C,tag:m.tag,payload:m.payload,callback:m.callback,next:null},P===null?(E=P=D,g=N):P=P.next=D,d|=C;if(m=m.next,m===null){if(m=a.shared.pending,m===null)break;C=m,m=C.next,C.next=null,a.lastBaseUpdate=C,a.shared.pending=null}}while(!0);if(P===null&&(g=N),a.baseState=g,a.firstBaseUpdate=E,a.lastBaseUpdate=P,t=a.shared.interleaved,t!==null){a=t;do d|=a.lane,a=a.next;while(a!==t)}else u===null&&(a.shared.lanes=0);On|=d,e.lanes=d,e.memoizedState=N}}function Tc(e,t,r){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var o=e[t],a=o.callback;if(a!==null){if(o.callback=null,o=r,typeof a!="function")throw Error(s(191,a));a.call(o)}}}var ei={},Mt=cn(ei),ti=cn(ei),ni=cn(ei);function Ln(e){if(e===ei)throw Error(s(174));return e}function ua(e,t){switch(fe(ni,t),fe(ti,e),fe(Mt,ei),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:uo(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=uo(t,e)}me(Mt),fe(Mt,t)}function mr(){me(Mt),me(ti),me(ni)}function Cc(e){Ln(ni.current);var t=Ln(Mt.current),r=uo(t,e.type);t!==r&&(fe(ti,e),fe(Mt,r))}function ca(e){ti.current===e&&(me(Mt),me(ti))}var ve=cn(0);function ls(e){for(var t=e;t!==null;){if(t.tag===13){var r=t.memoizedState;if(r!==null&&(r=r.dehydrated,r===null||r.data==="$?"||r.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var da=[];function fa(){for(var e=0;e<da.length;e++)da[e]._workInProgressVersionPrimary=null;da.length=0}var us=Ee.ReactCurrentDispatcher,ha=Ee.ReactCurrentBatchConfig,Dn=0,we=null,Ne=null,Ae=null,cs=!1,ri=!1,ii=0,Mm=0;function Ue(){throw Error(s(321))}function pa(e,t){if(t===null)return!1;for(var r=0;r<t.length&&r<e.length;r++)if(!kt(e[r],t[r]))return!1;return!0}function ma(e,t,r,o,a,u){if(Dn=u,we=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,us.current=e===null||e.memoizedState===null?jm:zm,e=r(o,a),ri){u=0;do{if(ri=!1,ii=0,25<=u)throw Error(s(301));u+=1,Ae=Ne=null,t.updateQueue=null,us.current=bm,e=r(o,a)}while(ri)}if(us.current=hs,t=Ne!==null&&Ne.next!==null,Dn=0,Ae=Ne=we=null,cs=!1,t)throw Error(s(300));return e}function ga(){var e=ii!==0;return ii=0,e}function Lt(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Ae===null?we.memoizedState=Ae=e:Ae=Ae.next=e,Ae}function ft(){if(Ne===null){var e=we.alternate;e=e!==null?e.memoizedState:null}else e=Ne.next;var t=Ae===null?we.memoizedState:Ae.next;if(t!==null)Ae=t,Ne=e;else{if(e===null)throw Error(s(310));Ne=e,e={memoizedState:Ne.memoizedState,baseState:Ne.baseState,baseQueue:Ne.baseQueue,queue:Ne.queue,next:null},Ae===null?we.memoizedState=Ae=e:Ae=Ae.next=e}return Ae}function si(e,t){return typeof t=="function"?t(e):t}function ya(e){var t=ft(),r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=e;var o=Ne,a=o.baseQueue,u=r.pending;if(u!==null){if(a!==null){var d=a.next;a.next=u.next,u.next=d}o.baseQueue=a=u,r.pending=null}if(a!==null){u=a.next,o=o.baseState;var m=d=null,g=null,E=u;do{var P=E.lane;if((Dn&P)===P)g!==null&&(g=g.next={lane:0,action:E.action,hasEagerState:E.hasEagerState,eagerState:E.eagerState,next:null}),o=E.hasEagerState?E.eagerState:e(o,E.action);else{var N={lane:P,action:E.action,hasEagerState:E.hasEagerState,eagerState:E.eagerState,next:null};g===null?(m=g=N,d=o):g=g.next=N,we.lanes|=P,On|=P}E=E.next}while(E!==null&&E!==u);g===null?d=o:g.next=m,kt(o,t.memoizedState)||(Ye=!0),t.memoizedState=o,t.baseState=d,t.baseQueue=g,r.lastRenderedState=o}if(e=r.interleaved,e!==null){a=e;do u=a.lane,we.lanes|=u,On|=u,a=a.next;while(a!==e)}else a===null&&(r.lanes=0);return[t.memoizedState,r.dispatch]}function va(e){var t=ft(),r=t.queue;if(r===null)throw Error(s(311));r.lastRenderedReducer=e;var o=r.dispatch,a=r.pending,u=t.memoizedState;if(a!==null){r.pending=null;var d=a=a.next;do u=e(u,d.action),d=d.next;while(d!==a);kt(u,t.memoizedState)||(Ye=!0),t.memoizedState=u,t.baseQueue===null&&(t.baseState=u),r.lastRenderedState=u}return[u,o]}function xc(){}function Pc(e,t){var r=we,o=ft(),a=t(),u=!kt(o.memoizedState,a);if(u&&(o.memoizedState=a,Ye=!0),o=o.queue,wa(Ac.bind(null,r,o,e),[e]),o.getSnapshot!==t||u||Ae!==null&&Ae.memoizedState.tag&1){if(r.flags|=2048,oi(9,Rc.bind(null,r,o,a,t),void 0,null),Me===null)throw Error(s(349));(Dn&30)!==0||Nc(r,t,a)}return a}function Nc(e,t,r){e.flags|=16384,e={getSnapshot:t,value:r},t=we.updateQueue,t===null?(t={lastEffect:null,stores:null},we.updateQueue=t,t.stores=[e]):(r=t.stores,r===null?t.stores=[e]:r.push(e))}function Rc(e,t,r,o){t.value=r,t.getSnapshot=o,Mc(t)&&Lc(e)}function Ac(e,t,r){return r(function(){Mc(t)&&Lc(e)})}function Mc(e){var t=e.getSnapshot;e=e.value;try{var r=t();return!kt(e,r)}catch{return!0}}function Lc(e){var t=Gt(e,1);t!==null&&Ct(t,e,1,-1)}function Dc(e){var t=Lt();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:si,lastRenderedState:e},t.queue=e,e=e.dispatch=Om.bind(null,we,e),[t.memoizedState,e]}function oi(e,t,r,o){return e={tag:e,create:t,destroy:r,deps:o,next:null},t=we.updateQueue,t===null?(t={lastEffect:null,stores:null},we.updateQueue=t,t.lastEffect=e.next=e):(r=t.lastEffect,r===null?t.lastEffect=e.next=e:(o=r.next,r.next=e,e.next=o,t.lastEffect=e)),e}function Oc(){return ft().memoizedState}function ds(e,t,r,o){var a=Lt();we.flags|=e,a.memoizedState=oi(1|t,r,void 0,o===void 0?null:o)}function fs(e,t,r,o){var a=ft();o=o===void 0?null:o;var u=void 0;if(Ne!==null){var d=Ne.memoizedState;if(u=d.destroy,o!==null&&pa(o,d.deps)){a.memoizedState=oi(t,r,u,o);return}}we.flags|=e,a.memoizedState=oi(1|t,r,u,o)}function jc(e,t){return ds(8390656,8,e,t)}function wa(e,t){return fs(2048,8,e,t)}function zc(e,t){return fs(4,2,e,t)}function bc(e,t){return fs(4,4,e,t)}function Uc(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Fc(e,t,r){return r=r!=null?r.concat([e]):null,fs(4,4,Uc.bind(null,t,e),r)}function _a(){}function Bc(e,t){var r=ft();t=t===void 0?null:t;var o=r.memoizedState;return o!==null&&t!==null&&pa(t,o[1])?o[0]:(r.memoizedState=[e,t],e)}function $c(e,t){var r=ft();t=t===void 0?null:t;var o=r.memoizedState;return o!==null&&t!==null&&pa(t,o[1])?o[0]:(e=e(),r.memoizedState=[e,t],e)}function Vc(e,t,r){return(Dn&21)===0?(e.baseState&&(e.baseState=!1,Ye=!0),e.memoizedState=r):(kt(r,t)||(r=wu(),we.lanes|=r,On|=r,e.baseState=!0),t)}function Lm(e,t){var r=ue;ue=r!==0&&4>r?r:4,e(!0);var o=ha.transition;ha.transition={};try{e(!1),t()}finally{ue=r,ha.transition=o}}function Hc(){return ft().memoizedState}function Dm(e,t,r){var o=vn(e);if(r={lane:o,action:r,hasEagerState:!1,eagerState:null,next:null},Wc(e))Gc(t,r);else if(r=Sc(e,t,r,o),r!==null){var a=Ve();Ct(r,e,o,a),Kc(r,t,o)}}function Om(e,t,r){var o=vn(e),a={lane:o,action:r,hasEagerState:!1,eagerState:null,next:null};if(Wc(e))Gc(t,a);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=t.lastRenderedReducer,u!==null))try{var d=t.lastRenderedState,m=u(d,r);if(a.hasEagerState=!0,a.eagerState=m,kt(m,d)){var g=t.interleaved;g===null?(a.next=a,aa(t)):(a.next=g.next,g.next=a),t.interleaved=a;return}}catch{}finally{}r=Sc(e,t,a,o),r!==null&&(a=Ve(),Ct(r,e,o,a),Kc(r,t,o))}}function Wc(e){var t=e.alternate;return e===we||t!==null&&t===we}function Gc(e,t){ri=cs=!0;var r=e.pending;r===null?t.next=t:(t.next=r.next,r.next=t),e.pending=t}function Kc(e,t,r){if((r&4194240)!==0){var o=t.lanes;o&=e.pendingLanes,r|=o,t.lanes=r,So(e,r)}}var hs={readContext:dt,useCallback:Ue,useContext:Ue,useEffect:Ue,useImperativeHandle:Ue,useInsertionEffect:Ue,useLayoutEffect:Ue,useMemo:Ue,useReducer:Ue,useRef:Ue,useState:Ue,useDebugValue:Ue,useDeferredValue:Ue,useTransition:Ue,useMutableSource:Ue,useSyncExternalStore:Ue,useId:Ue,unstable_isNewReconciler:!1},jm={readContext:dt,useCallback:function(e,t){return Lt().memoizedState=[e,t===void 0?null:t],e},useContext:dt,useEffect:jc,useImperativeHandle:function(e,t,r){return r=r!=null?r.concat([e]):null,ds(4194308,4,Uc.bind(null,t,e),r)},useLayoutEffect:function(e,t){return ds(4194308,4,e,t)},useInsertionEffect:function(e,t){return ds(4,2,e,t)},useMemo:function(e,t){var r=Lt();return t=t===void 0?null:t,e=e(),r.memoizedState=[e,t],e},useReducer:function(e,t,r){var o=Lt();return t=r!==void 0?r(t):t,o.memoizedState=o.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},o.queue=e,e=e.dispatch=Dm.bind(null,we,e),[o.memoizedState,e]},useRef:function(e){var t=Lt();return e={current:e},t.memoizedState=e},useState:Dc,useDebugValue:_a,useDeferredValue:function(e){return Lt().memoizedState=e},useTransition:function(){var e=Dc(!1),t=e[0];return e=Lm.bind(null,e[1]),Lt().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,r){var o=we,a=Lt();if(ye){if(r===void 0)throw Error(s(407));r=r()}else{if(r=t(),Me===null)throw Error(s(349));(Dn&30)!==0||Nc(o,t,r)}a.memoizedState=r;var u={value:r,getSnapshot:t};return a.queue=u,jc(Ac.bind(null,o,u,e),[e]),o.flags|=2048,oi(9,Rc.bind(null,o,u,r,t),void 0,null),r},useId:function(){var e=Lt(),t=Me.identifierPrefix;if(ye){var r=Wt,o=Ht;r=(o&~(1<<32-_t(o)-1)).toString(32)+r,t=":"+t+"R"+r,r=ii++,0<r&&(t+="H"+r.toString(32)),t+=":"}else r=Mm++,t=":"+t+"r"+r.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},zm={readContext:dt,useCallback:Bc,useContext:dt,useEffect:wa,useImperativeHandle:Fc,useInsertionEffect:zc,useLayoutEffect:bc,useMemo:$c,useReducer:ya,useRef:Oc,useState:function(){return ya(si)},useDebugValue:_a,useDeferredValue:function(e){var t=ft();return Vc(t,Ne.memoizedState,e)},useTransition:function(){var e=ya(si)[0],t=ft().memoizedState;return[e,t]},useMutableSource:xc,useSyncExternalStore:Pc,useId:Hc,unstable_isNewReconciler:!1},bm={readContext:dt,useCallback:Bc,useContext:dt,useEffect:wa,useImperativeHandle:Fc,useInsertionEffect:zc,useLayoutEffect:bc,useMemo:$c,useReducer:va,useRef:Oc,useState:function(){return va(si)},useDebugValue:_a,useDeferredValue:function(e){var t=ft();return Ne===null?t.memoizedState=e:Vc(t,Ne.memoizedState,e)},useTransition:function(){var e=va(si)[0],t=ft().memoizedState;return[e,t]},useMutableSource:xc,useSyncExternalStore:Pc,useId:Hc,unstable_isNewReconciler:!1};function Et(e,t){if(e&&e.defaultProps){t=z({},t),e=e.defaultProps;for(var r in e)t[r]===void 0&&(t[r]=e[r]);return t}return t}function ka(e,t,r,o){t=e.memoizedState,r=r(o,t),r=r==null?t:z({},t,r),e.memoizedState=r,e.lanes===0&&(e.updateQueue.baseState=r)}var ps={isMounted:function(e){return(e=e._reactInternals)?xn(e)===e:!1},enqueueSetState:function(e,t,r){e=e._reactInternals;var o=Ve(),a=vn(e),u=Kt(o,a);u.payload=t,r!=null&&(u.callback=r),t=pn(e,u,a),t!==null&&(Ct(t,e,a,o),os(t,e,a))},enqueueReplaceState:function(e,t,r){e=e._reactInternals;var o=Ve(),a=vn(e),u=Kt(o,a);u.tag=1,u.payload=t,r!=null&&(u.callback=r),t=pn(e,u,a),t!==null&&(Ct(t,e,a,o),os(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var r=Ve(),o=vn(e),a=Kt(r,o);a.tag=2,t!=null&&(a.callback=t),t=pn(e,a,o),t!==null&&(Ct(t,e,o,r),os(t,e,o))}};function qc(e,t,r,o,a,u,d){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(o,u,d):t.prototype&&t.prototype.isPureReactComponent?!Gr(r,o)||!Gr(a,u):!0}function Qc(e,t,r){var o=!1,a=dn,u=t.contextType;return typeof u=="object"&&u!==null?u=dt(u):(a=Qe(t)?Nn:be.current,o=t.contextTypes,u=(o=o!=null)?lr(e,a):dn),t=new t(r,u),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=ps,e.stateNode=t,t._reactInternals=e,o&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=a,e.__reactInternalMemoizedMaskedChildContext=u),t}function Yc(e,t,r,o){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(r,o),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(r,o),t.state!==e&&ps.enqueueReplaceState(t,t.state,null)}function Sa(e,t,r,o){var a=e.stateNode;a.props=r,a.state=e.memoizedState,a.refs={},la(e);var u=t.contextType;typeof u=="object"&&u!==null?a.context=dt(u):(u=Qe(t)?Nn:be.current,a.context=lr(e,u)),a.state=e.memoizedState,u=t.getDerivedStateFromProps,typeof u=="function"&&(ka(e,t,u,r),a.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof a.getSnapshotBeforeUpdate=="function"||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(t=a.state,typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount(),t!==a.state&&ps.enqueueReplaceState(a,a.state,null),as(e,r,a,o),a.state=e.memoizedState),typeof a.componentDidMount=="function"&&(e.flags|=4194308)}function gr(e,t){try{var r="",o=t;do r+=ie(o),o=o.return;while(o);var a=r}catch(u){a=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:t,stack:a,digest:null}}function Ea(e,t,r){return{value:e,source:null,stack:r??null,digest:t??null}}function Ia(e,t){try{console.error(t.value)}catch(r){setTimeout(function(){throw r})}}var Um=typeof WeakMap=="function"?WeakMap:Map;function Jc(e,t,r){r=Kt(-1,r),r.tag=3,r.payload={element:null};var o=t.value;return r.callback=function(){ks||(ks=!0,Ua=o),Ia(e,t)},r}function Xc(e,t,r){r=Kt(-1,r),r.tag=3;var o=e.type.getDerivedStateFromError;if(typeof o=="function"){var a=t.value;r.payload=function(){return o(a)},r.callback=function(){Ia(e,t)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch=="function"&&(r.callback=function(){Ia(e,t),typeof o!="function"&&(gn===null?gn=new Set([this]):gn.add(this));var d=t.stack;this.componentDidCatch(t.value,{componentStack:d!==null?d:""})}),r}function Zc(e,t,r){var o=e.pingCache;if(o===null){o=e.pingCache=new Um;var a=new Set;o.set(t,a)}else a=o.get(t),a===void 0&&(a=new Set,o.set(t,a));a.has(r)||(a.add(r),e=Zm.bind(null,e,t,r),t.then(e,e))}function ed(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function td(e,t,r,o,a){return(e.mode&1)===0?(e===t?e.flags|=65536:(e.flags|=128,r.flags|=131072,r.flags&=-52805,r.tag===1&&(r.alternate===null?r.tag=17:(t=Kt(-1,1),t.tag=2,pn(r,t,1))),r.lanes|=1),e):(e.flags|=65536,e.lanes=a,e)}var Fm=Ee.ReactCurrentOwner,Ye=!1;function $e(e,t,r,o){t.child=e===null?kc(t,null,r,o):fr(t,e.child,r,o)}function nd(e,t,r,o,a){r=r.render;var u=t.ref;return pr(t,a),o=ma(e,t,r,o,u,a),r=ga(),e!==null&&!Ye?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,qt(e,t,a)):(ye&&r&&Xo(t),t.flags|=1,$e(e,t,o,a),t.child)}function rd(e,t,r,o,a){if(e===null){var u=r.type;return typeof u=="function"&&!Ga(u)&&u.defaultProps===void 0&&r.compare===null&&r.defaultProps===void 0?(t.tag=15,t.type=u,id(e,t,u,o,a)):(e=xs(r.type,null,o,t,t.mode,a),e.ref=t.ref,e.return=t,t.child=e)}if(u=e.child,(e.lanes&a)===0){var d=u.memoizedProps;if(r=r.compare,r=r!==null?r:Gr,r(d,o)&&e.ref===t.ref)return qt(e,t,a)}return t.flags|=1,e=_n(u,o),e.ref=t.ref,e.return=t,t.child=e}function id(e,t,r,o,a){if(e!==null){var u=e.memoizedProps;if(Gr(u,o)&&e.ref===t.ref)if(Ye=!1,t.pendingProps=o=u,(e.lanes&a)!==0)(e.flags&131072)!==0&&(Ye=!0);else return t.lanes=e.lanes,qt(e,t,a)}return Ta(e,t,r,o,a)}function sd(e,t,r){var o=t.pendingProps,a=o.children,u=e!==null?e.memoizedState:null;if(o.mode==="hidden")if((t.mode&1)===0)t.memoizedState={baseLanes:0,cachePool:null,transitions:null},fe(vr,at),at|=r;else{if((r&1073741824)===0)return e=u!==null?u.baseLanes|r:r,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,fe(vr,at),at|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},o=u!==null?u.baseLanes:r,fe(vr,at),at|=o}else u!==null?(o=u.baseLanes|r,t.memoizedState=null):o=r,fe(vr,at),at|=o;return $e(e,t,a,r),t.child}function od(e,t){var r=t.ref;(e===null&&r!==null||e!==null&&e.ref!==r)&&(t.flags|=512,t.flags|=2097152)}function Ta(e,t,r,o,a){var u=Qe(r)?Nn:be.current;return u=lr(t,u),pr(t,a),r=ma(e,t,r,o,u,a),o=ga(),e!==null&&!Ye?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,qt(e,t,a)):(ye&&o&&Xo(t),t.flags|=1,$e(e,t,r,a),t.child)}function ad(e,t,r,o,a){if(Qe(r)){var u=!0;Xi(t)}else u=!1;if(pr(t,a),t.stateNode===null)gs(e,t),Qc(t,r,o),Sa(t,r,o,a),o=!0;else if(e===null){var d=t.stateNode,m=t.memoizedProps;d.props=m;var g=d.context,E=r.contextType;typeof E=="object"&&E!==null?E=dt(E):(E=Qe(r)?Nn:be.current,E=lr(t,E));var P=r.getDerivedStateFromProps,N=typeof P=="function"||typeof d.getSnapshotBeforeUpdate=="function";N||typeof d.UNSAFE_componentWillReceiveProps!="function"&&typeof d.componentWillReceiveProps!="function"||(m!==o||g!==E)&&Yc(t,d,o,E),hn=!1;var C=t.memoizedState;d.state=C,as(t,o,d,a),g=t.memoizedState,m!==o||C!==g||qe.current||hn?(typeof P=="function"&&(ka(t,r,P,o),g=t.memoizedState),(m=hn||qc(t,r,m,o,C,g,E))?(N||typeof d.UNSAFE_componentWillMount!="function"&&typeof d.componentWillMount!="function"||(typeof d.componentWillMount=="function"&&d.componentWillMount(),typeof d.UNSAFE_componentWillMount=="function"&&d.UNSAFE_componentWillMount()),typeof d.componentDidMount=="function"&&(t.flags|=4194308)):(typeof d.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=o,t.memoizedState=g),d.props=o,d.state=g,d.context=E,o=m):(typeof d.componentDidMount=="function"&&(t.flags|=4194308),o=!1)}else{d=t.stateNode,Ec(e,t),m=t.memoizedProps,E=t.type===t.elementType?m:Et(t.type,m),d.props=E,N=t.pendingProps,C=d.context,g=r.contextType,typeof g=="object"&&g!==null?g=dt(g):(g=Qe(r)?Nn:be.current,g=lr(t,g));var D=r.getDerivedStateFromProps;(P=typeof D=="function"||typeof d.getSnapshotBeforeUpdate=="function")||typeof d.UNSAFE_componentWillReceiveProps!="function"&&typeof d.componentWillReceiveProps!="function"||(m!==N||C!==g)&&Yc(t,d,o,g),hn=!1,C=t.memoizedState,d.state=C,as(t,o,d,a);var b=t.memoizedState;m!==N||C!==b||qe.current||hn?(typeof D=="function"&&(ka(t,r,D,o),b=t.memoizedState),(E=hn||qc(t,r,E,o,C,b,g)||!1)?(P||typeof d.UNSAFE_componentWillUpdate!="function"&&typeof d.componentWillUpdate!="function"||(typeof d.componentWillUpdate=="function"&&d.componentWillUpdate(o,b,g),typeof d.UNSAFE_componentWillUpdate=="function"&&d.UNSAFE_componentWillUpdate(o,b,g)),typeof d.componentDidUpdate=="function"&&(t.flags|=4),typeof d.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof d.componentDidUpdate!="function"||m===e.memoizedProps&&C===e.memoizedState||(t.flags|=4),typeof d.getSnapshotBeforeUpdate!="function"||m===e.memoizedProps&&C===e.memoizedState||(t.flags|=1024),t.memoizedProps=o,t.memoizedState=b),d.props=o,d.state=b,d.context=g,o=E):(typeof d.componentDidUpdate!="function"||m===e.memoizedProps&&C===e.memoizedState||(t.flags|=4),typeof d.getSnapshotBeforeUpdate!="function"||m===e.memoizedProps&&C===e.memoizedState||(t.flags|=1024),o=!1)}return Ca(e,t,r,o,u,a)}function Ca(e,t,r,o,a,u){od(e,t);var d=(t.flags&128)!==0;if(!o&&!d)return a&&fc(t,r,!1),qt(e,t,u);o=t.stateNode,Fm.current=t;var m=d&&typeof r.getDerivedStateFromError!="function"?null:o.render();return t.flags|=1,e!==null&&d?(t.child=fr(t,e.child,null,u),t.child=fr(t,null,m,u)):$e(e,t,m,u),t.memoizedState=o.state,a&&fc(t,r,!0),t.child}function ld(e){var t=e.stateNode;t.pendingContext?cc(e,t.pendingContext,t.pendingContext!==t.context):t.context&&cc(e,t.context,!1),ua(e,t.containerInfo)}function ud(e,t,r,o,a){return dr(),na(a),t.flags|=256,$e(e,t,r,o),t.child}var xa={dehydrated:null,treeContext:null,retryLane:0};function Pa(e){return{baseLanes:e,cachePool:null,transitions:null}}function cd(e,t,r){var o=t.pendingProps,a=ve.current,u=!1,d=(t.flags&128)!==0,m;if((m=d)||(m=e!==null&&e.memoizedState===null?!1:(a&2)!==0),m?(u=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(a|=1),fe(ve,a&1),e===null)return ta(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?((t.mode&1)===0?t.lanes=1:e.data==="$!"?t.lanes=8:t.lanes=1073741824,null):(d=o.children,e=o.fallback,u?(o=t.mode,u=t.child,d={mode:"hidden",children:d},(o&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=d):u=Ps(d,o,0,null),e=Un(e,o,r,null),u.return=t,e.return=t,u.sibling=e,t.child=u,t.child.memoizedState=Pa(r),t.memoizedState=xa,e):Na(t,d));if(a=e.memoizedState,a!==null&&(m=a.dehydrated,m!==null))return Bm(e,t,d,o,m,a,r);if(u){u=o.fallback,d=t.mode,a=e.child,m=a.sibling;var g={mode:"hidden",children:o.children};return(d&1)===0&&t.child!==a?(o=t.child,o.childLanes=0,o.pendingProps=g,t.deletions=null):(o=_n(a,g),o.subtreeFlags=a.subtreeFlags&14680064),m!==null?u=_n(m,u):(u=Un(u,d,r,null),u.flags|=2),u.return=t,o.return=t,o.sibling=u,t.child=o,o=u,u=t.child,d=e.child.memoizedState,d=d===null?Pa(r):{baseLanes:d.baseLanes|r,cachePool:null,transitions:d.transitions},u.memoizedState=d,u.childLanes=e.childLanes&~r,t.memoizedState=xa,o}return u=e.child,e=u.sibling,o=_n(u,{mode:"visible",children:o.children}),(t.mode&1)===0&&(o.lanes=r),o.return=t,o.sibling=null,e!==null&&(r=t.deletions,r===null?(t.deletions=[e],t.flags|=16):r.push(e)),t.child=o,t.memoizedState=null,o}function Na(e,t){return t=Ps({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function ms(e,t,r,o){return o!==null&&na(o),fr(t,e.child,null,r),e=Na(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Bm(e,t,r,o,a,u,d){if(r)return t.flags&256?(t.flags&=-257,o=Ea(Error(s(422))),ms(e,t,d,o)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(u=o.fallback,a=t.mode,o=Ps({mode:"visible",children:o.children},a,0,null),u=Un(u,a,d,null),u.flags|=2,o.return=t,u.return=t,o.sibling=u,t.child=o,(t.mode&1)!==0&&fr(t,e.child,null,d),t.child.memoizedState=Pa(d),t.memoizedState=xa,u);if((t.mode&1)===0)return ms(e,t,d,null);if(a.data==="$!"){if(o=a.nextSibling&&a.nextSibling.dataset,o)var m=o.dgst;return o=m,u=Error(s(419)),o=Ea(u,o,void 0),ms(e,t,d,o)}if(m=(d&e.childLanes)!==0,Ye||m){if(o=Me,o!==null){switch(d&-d){case 4:a=2;break;case 16:a=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:a=32;break;case 536870912:a=268435456;break;default:a=0}a=(a&(o.suspendedLanes|d))!==0?0:a,a!==0&&a!==u.retryLane&&(u.retryLane=a,Gt(e,a),Ct(o,e,a,-1))}return Wa(),o=Ea(Error(s(421))),ms(e,t,d,o)}return a.data==="$?"?(t.flags|=128,t.child=e.child,t=eg.bind(null,e),a._reactRetry=t,null):(e=u.treeContext,ot=un(a.nextSibling),st=t,ye=!0,St=null,e!==null&&(ut[ct++]=Ht,ut[ct++]=Wt,ut[ct++]=Rn,Ht=e.id,Wt=e.overflow,Rn=t),t=Na(t,o.children),t.flags|=4096,t)}function dd(e,t,r){e.lanes|=t;var o=e.alternate;o!==null&&(o.lanes|=t),oa(e.return,t,r)}function Ra(e,t,r,o,a){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:o,tail:r,tailMode:a}:(u.isBackwards=t,u.rendering=null,u.renderingStartTime=0,u.last=o,u.tail=r,u.tailMode=a)}function fd(e,t,r){var o=t.pendingProps,a=o.revealOrder,u=o.tail;if($e(e,t,o.children,r),o=ve.current,(o&2)!==0)o=o&1|2,t.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&dd(e,r,t);else if(e.tag===19)dd(e,r,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}o&=1}if(fe(ve,o),(t.mode&1)===0)t.memoizedState=null;else switch(a){case"forwards":for(r=t.child,a=null;r!==null;)e=r.alternate,e!==null&&ls(e)===null&&(a=r),r=r.sibling;r=a,r===null?(a=t.child,t.child=null):(a=r.sibling,r.sibling=null),Ra(t,!1,a,r,u);break;case"backwards":for(r=null,a=t.child,t.child=null;a!==null;){if(e=a.alternate,e!==null&&ls(e)===null){t.child=a;break}e=a.sibling,a.sibling=r,r=a,a=e}Ra(t,!0,r,null,u);break;case"together":Ra(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function gs(e,t){(t.mode&1)===0&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function qt(e,t,r){if(e!==null&&(t.dependencies=e.dependencies),On|=t.lanes,(r&t.childLanes)===0)return null;if(e!==null&&t.child!==e.child)throw Error(s(153));if(t.child!==null){for(e=t.child,r=_n(e,e.pendingProps),t.child=r,r.return=t;e.sibling!==null;)e=e.sibling,r=r.sibling=_n(e,e.pendingProps),r.return=t;r.sibling=null}return t.child}function $m(e,t,r){switch(t.tag){case 3:ld(t),dr();break;case 5:Cc(t);break;case 1:Qe(t.type)&&Xi(t);break;case 4:ua(t,t.stateNode.containerInfo);break;case 10:var o=t.type._context,a=t.memoizedProps.value;fe(is,o._currentValue),o._currentValue=a;break;case 13:if(o=t.memoizedState,o!==null)return o.dehydrated!==null?(fe(ve,ve.current&1),t.flags|=128,null):(r&t.child.childLanes)!==0?cd(e,t,r):(fe(ve,ve.current&1),e=qt(e,t,r),e!==null?e.sibling:null);fe(ve,ve.current&1);break;case 19:if(o=(r&t.childLanes)!==0,(e.flags&128)!==0){if(o)return fd(e,t,r);t.flags|=128}if(a=t.memoizedState,a!==null&&(a.rendering=null,a.tail=null,a.lastEffect=null),fe(ve,ve.current),o)break;return null;case 22:case 23:return t.lanes=0,sd(e,t,r)}return qt(e,t,r)}var hd,Aa,pd,md;hd=function(e,t){for(var r=t.child;r!==null;){if(r.tag===5||r.tag===6)e.appendChild(r.stateNode);else if(r.tag!==4&&r.child!==null){r.child.return=r,r=r.child;continue}if(r===t)break;for(;r.sibling===null;){if(r.return===null||r.return===t)return;r=r.return}r.sibling.return=r.return,r=r.sibling}},Aa=function(){},pd=function(e,t,r,o){var a=e.memoizedProps;if(a!==o){e=t.stateNode,Ln(Mt.current);var u=null;switch(r){case"input":a=so(e,a),o=so(e,o),u=[];break;case"select":a=z({},a,{value:void 0}),o=z({},o,{value:void 0}),u=[];break;case"textarea":a=lo(e,a),o=lo(e,o),u=[];break;default:typeof a.onClick!="function"&&typeof o.onClick=="function"&&(e.onclick=Qi)}co(r,o);var d;r=null;for(E in a)if(!o.hasOwnProperty(E)&&a.hasOwnProperty(E)&&a[E]!=null)if(E==="style"){var m=a[E];for(d in m)m.hasOwnProperty(d)&&(r||(r={}),r[d]="")}else E!=="dangerouslySetInnerHTML"&&E!=="children"&&E!=="suppressContentEditableWarning"&&E!=="suppressHydrationWarning"&&E!=="autoFocus"&&(c.hasOwnProperty(E)?u||(u=[]):(u=u||[]).push(E,null));for(E in o){var g=o[E];if(m=a!=null?a[E]:void 0,o.hasOwnProperty(E)&&g!==m&&(g!=null||m!=null))if(E==="style")if(m){for(d in m)!m.hasOwnProperty(d)||g&&g.hasOwnProperty(d)||(r||(r={}),r[d]="");for(d in g)g.hasOwnProperty(d)&&m[d]!==g[d]&&(r||(r={}),r[d]=g[d])}else r||(u||(u=[]),u.push(E,r)),r=g;else E==="dangerouslySetInnerHTML"?(g=g?g.__html:void 0,m=m?m.__html:void 0,g!=null&&m!==g&&(u=u||[]).push(E,g)):E==="children"?typeof g!="string"&&typeof g!="number"||(u=u||[]).push(E,""+g):E!=="suppressContentEditableWarning"&&E!=="suppressHydrationWarning"&&(c.hasOwnProperty(E)?(g!=null&&E==="onScroll"&&pe("scroll",e),u||m===g||(u=[])):(u=u||[]).push(E,g))}r&&(u=u||[]).push("style",r);var E=u;(t.updateQueue=E)&&(t.flags|=4)}},md=function(e,t,r,o){r!==o&&(t.flags|=4)};function ai(e,t){if(!ye)switch(e.tailMode){case"hidden":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?e.tail=null:r.sibling=null;break;case"collapsed":r=e.tail;for(var o=null;r!==null;)r.alternate!==null&&(o=r),r=r.sibling;o===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:o.sibling=null}}function Fe(e){var t=e.alternate!==null&&e.alternate.child===e.child,r=0,o=0;if(t)for(var a=e.child;a!==null;)r|=a.lanes|a.childLanes,o|=a.subtreeFlags&14680064,o|=a.flags&14680064,a.return=e,a=a.sibling;else for(a=e.child;a!==null;)r|=a.lanes|a.childLanes,o|=a.subtreeFlags,o|=a.flags,a.return=e,a=a.sibling;return e.subtreeFlags|=o,e.childLanes=r,t}function Vm(e,t,r){var o=t.pendingProps;switch(Zo(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Fe(t),null;case 1:return Qe(t.type)&&Ji(),Fe(t),null;case 3:return o=t.stateNode,mr(),me(qe),me(be),fa(),o.pendingContext&&(o.context=o.pendingContext,o.pendingContext=null),(e===null||e.child===null)&&(ns(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,St!==null&&($a(St),St=null))),Aa(e,t),Fe(t),null;case 5:ca(t);var a=Ln(ni.current);if(r=t.type,e!==null&&t.stateNode!=null)pd(e,t,r,o,a),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!o){if(t.stateNode===null)throw Error(s(166));return Fe(t),null}if(e=Ln(Mt.current),ns(t)){o=t.stateNode,r=t.type;var u=t.memoizedProps;switch(o[At]=t,o[Jr]=u,e=(t.mode&1)!==0,r){case"dialog":pe("cancel",o),pe("close",o);break;case"iframe":case"object":case"embed":pe("load",o);break;case"video":case"audio":for(a=0;a<qr.length;a++)pe(qr[a],o);break;case"source":pe("error",o);break;case"img":case"image":case"link":pe("error",o),pe("load",o);break;case"details":pe("toggle",o);break;case"input":Ql(o,u),pe("invalid",o);break;case"select":o._wrapperState={wasMultiple:!!u.multiple},pe("invalid",o);break;case"textarea":Xl(o,u),pe("invalid",o)}co(r,u),a=null;for(var d in u)if(u.hasOwnProperty(d)){var m=u[d];d==="children"?typeof m=="string"?o.textContent!==m&&(u.suppressHydrationWarning!==!0&&qi(o.textContent,m,e),a=["children",m]):typeof m=="number"&&o.textContent!==""+m&&(u.suppressHydrationWarning!==!0&&qi(o.textContent,m,e),a=["children",""+m]):c.hasOwnProperty(d)&&m!=null&&d==="onScroll"&&pe("scroll",o)}switch(r){case"input":Ti(o),Jl(o,u,!0);break;case"textarea":Ti(o),eu(o);break;case"select":case"option":break;default:typeof u.onClick=="function"&&(o.onclick=Qi)}o=a,t.updateQueue=o,o!==null&&(t.flags|=4)}else{d=a.nodeType===9?a:a.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=tu(r)),e==="http://www.w3.org/1999/xhtml"?r==="script"?(e=d.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof o.is=="string"?e=d.createElement(r,{is:o.is}):(e=d.createElement(r),r==="select"&&(d=e,o.multiple?d.multiple=!0:o.size&&(d.size=o.size))):e=d.createElementNS(e,r),e[At]=t,e[Jr]=o,hd(e,t,!1,!1),t.stateNode=e;e:{switch(d=fo(r,o),r){case"dialog":pe("cancel",e),pe("close",e),a=o;break;case"iframe":case"object":case"embed":pe("load",e),a=o;break;case"video":case"audio":for(a=0;a<qr.length;a++)pe(qr[a],e);a=o;break;case"source":pe("error",e),a=o;break;case"img":case"image":case"link":pe("error",e),pe("load",e),a=o;break;case"details":pe("toggle",e),a=o;break;case"input":Ql(e,o),a=so(e,o),pe("invalid",e);break;case"option":a=o;break;case"select":e._wrapperState={wasMultiple:!!o.multiple},a=z({},o,{value:void 0}),pe("invalid",e);break;case"textarea":Xl(e,o),a=lo(e,o),pe("invalid",e);break;default:a=o}co(r,a),m=a;for(u in m)if(m.hasOwnProperty(u)){var g=m[u];u==="style"?iu(e,g):u==="dangerouslySetInnerHTML"?(g=g?g.__html:void 0,g!=null&&nu(e,g)):u==="children"?typeof g=="string"?(r!=="textarea"||g!=="")&&Nr(e,g):typeof g=="number"&&Nr(e,""+g):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(c.hasOwnProperty(u)?g!=null&&u==="onScroll"&&pe("scroll",e):g!=null&&tt(e,u,g,d))}switch(r){case"input":Ti(e),Jl(e,o,!1);break;case"textarea":Ti(e),eu(e);break;case"option":o.value!=null&&e.setAttribute("value",""+le(o.value));break;case"select":e.multiple=!!o.multiple,u=o.value,u!=null?Yn(e,!!o.multiple,u,!1):o.defaultValue!=null&&Yn(e,!!o.multiple,o.defaultValue,!0);break;default:typeof a.onClick=="function"&&(e.onclick=Qi)}switch(r){case"button":case"input":case"select":case"textarea":o=!!o.autoFocus;break e;case"img":o=!0;break e;default:o=!1}}o&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return Fe(t),null;case 6:if(e&&t.stateNode!=null)md(e,t,e.memoizedProps,o);else{if(typeof o!="string"&&t.stateNode===null)throw Error(s(166));if(r=Ln(ni.current),Ln(Mt.current),ns(t)){if(o=t.stateNode,r=t.memoizedProps,o[At]=t,(u=o.nodeValue!==r)&&(e=st,e!==null))switch(e.tag){case 3:qi(o.nodeValue,r,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&qi(o.nodeValue,r,(e.mode&1)!==0)}u&&(t.flags|=4)}else o=(r.nodeType===9?r:r.ownerDocument).createTextNode(o),o[At]=t,t.stateNode=o}return Fe(t),null;case 13:if(me(ve),o=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(ye&&ot!==null&&(t.mode&1)!==0&&(t.flags&128)===0)vc(),dr(),t.flags|=98560,u=!1;else if(u=ns(t),o!==null&&o.dehydrated!==null){if(e===null){if(!u)throw Error(s(318));if(u=t.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(s(317));u[At]=t}else dr(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;Fe(t),u=!1}else St!==null&&($a(St),St=null),u=!0;if(!u)return t.flags&65536?t:null}return(t.flags&128)!==0?(t.lanes=r,t):(o=o!==null,o!==(e!==null&&e.memoizedState!==null)&&o&&(t.child.flags|=8192,(t.mode&1)!==0&&(e===null||(ve.current&1)!==0?Re===0&&(Re=3):Wa())),t.updateQueue!==null&&(t.flags|=4),Fe(t),null);case 4:return mr(),Aa(e,t),e===null&&Qr(t.stateNode.containerInfo),Fe(t),null;case 10:return sa(t.type._context),Fe(t),null;case 17:return Qe(t.type)&&Ji(),Fe(t),null;case 19:if(me(ve),u=t.memoizedState,u===null)return Fe(t),null;if(o=(t.flags&128)!==0,d=u.rendering,d===null)if(o)ai(u,!1);else{if(Re!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(d=ls(e),d!==null){for(t.flags|=128,ai(u,!1),o=d.updateQueue,o!==null&&(t.updateQueue=o,t.flags|=4),t.subtreeFlags=0,o=r,r=t.child;r!==null;)u=r,e=o,u.flags&=14680066,d=u.alternate,d===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=d.childLanes,u.lanes=d.lanes,u.child=d.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=d.memoizedProps,u.memoizedState=d.memoizedState,u.updateQueue=d.updateQueue,u.type=d.type,e=d.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),r=r.sibling;return fe(ve,ve.current&1|2),t.child}e=e.sibling}u.tail!==null&&Ie()>wr&&(t.flags|=128,o=!0,ai(u,!1),t.lanes=4194304)}else{if(!o)if(e=ls(d),e!==null){if(t.flags|=128,o=!0,r=e.updateQueue,r!==null&&(t.updateQueue=r,t.flags|=4),ai(u,!0),u.tail===null&&u.tailMode==="hidden"&&!d.alternate&&!ye)return Fe(t),null}else 2*Ie()-u.renderingStartTime>wr&&r!==1073741824&&(t.flags|=128,o=!0,ai(u,!1),t.lanes=4194304);u.isBackwards?(d.sibling=t.child,t.child=d):(r=u.last,r!==null?r.sibling=d:t.child=d,u.last=d)}return u.tail!==null?(t=u.tail,u.rendering=t,u.tail=t.sibling,u.renderingStartTime=Ie(),t.sibling=null,r=ve.current,fe(ve,o?r&1|2:r&1),t):(Fe(t),null);case 22:case 23:return Ha(),o=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==o&&(t.flags|=8192),o&&(t.mode&1)!==0?(at&1073741824)!==0&&(Fe(t),t.subtreeFlags&6&&(t.flags|=8192)):Fe(t),null;case 24:return null;case 25:return null}throw Error(s(156,t.tag))}function Hm(e,t){switch(Zo(t),t.tag){case 1:return Qe(t.type)&&Ji(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return mr(),me(qe),me(be),fa(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 5:return ca(t),null;case 13:if(me(ve),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(s(340));dr()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return me(ve),null;case 4:return mr(),null;case 10:return sa(t.type._context),null;case 22:case 23:return Ha(),null;case 24:return null;default:return null}}var ys=!1,Be=!1,Wm=typeof WeakSet=="function"?WeakSet:Set,j=null;function yr(e,t){var r=e.ref;if(r!==null)if(typeof r=="function")try{r(null)}catch(o){Se(e,t,o)}else r.current=null}function Ma(e,t,r){try{r()}catch(o){Se(e,t,o)}}var gd=!1;function Gm(e,t){if(Ho=zi,e=qu(),jo(e)){if("selectionStart"in e)var r={start:e.selectionStart,end:e.selectionEnd};else e:{r=(r=e.ownerDocument)&&r.defaultView||window;var o=r.getSelection&&r.getSelection();if(o&&o.rangeCount!==0){r=o.anchorNode;var a=o.anchorOffset,u=o.focusNode;o=o.focusOffset;try{r.nodeType,u.nodeType}catch{r=null;break e}var d=0,m=-1,g=-1,E=0,P=0,N=e,C=null;t:for(;;){for(var D;N!==r||a!==0&&N.nodeType!==3||(m=d+a),N!==u||o!==0&&N.nodeType!==3||(g=d+o),N.nodeType===3&&(d+=N.nodeValue.length),(D=N.firstChild)!==null;)C=N,N=D;for(;;){if(N===e)break t;if(C===r&&++E===a&&(m=d),C===u&&++P===o&&(g=d),(D=N.nextSibling)!==null)break;N=C,C=N.parentNode}N=D}r=m===-1||g===-1?null:{start:m,end:g}}else r=null}r=r||{start:0,end:0}}else r=null;for(Wo={focusedElem:e,selectionRange:r},zi=!1,j=t;j!==null;)if(t=j,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,j=e;else for(;j!==null;){t=j;try{var b=t.alternate;if((t.flags&1024)!==0)switch(t.tag){case 0:case 11:case 15:break;case 1:if(b!==null){var U=b.memoizedProps,Te=b.memoizedState,k=t.stateNode,y=k.getSnapshotBeforeUpdate(t.elementType===t.type?U:Et(t.type,U),Te);k.__reactInternalSnapshotBeforeUpdate=y}break;case 3:var S=t.stateNode.containerInfo;S.nodeType===1?S.textContent="":S.nodeType===9&&S.documentElement&&S.removeChild(S.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(s(163))}}catch(R){Se(t,t.return,R)}if(e=t.sibling,e!==null){e.return=t.return,j=e;break}j=t.return}return b=gd,gd=!1,b}function li(e,t,r){var o=t.updateQueue;if(o=o!==null?o.lastEffect:null,o!==null){var a=o=o.next;do{if((a.tag&e)===e){var u=a.destroy;a.destroy=void 0,u!==void 0&&Ma(t,r,u)}a=a.next}while(a!==o)}}function vs(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var r=t=t.next;do{if((r.tag&e)===e){var o=r.create;r.destroy=o()}r=r.next}while(r!==t)}}function La(e){var t=e.ref;if(t!==null){var r=e.stateNode;switch(e.tag){case 5:e=r;break;default:e=r}typeof t=="function"?t(e):t.current=e}}function yd(e){var t=e.alternate;t!==null&&(e.alternate=null,yd(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[At],delete t[Jr],delete t[Qo],delete t[Pm],delete t[Nm])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function vd(e){return e.tag===5||e.tag===3||e.tag===4}function wd(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||vd(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Da(e,t,r){var o=e.tag;if(o===5||o===6)e=e.stateNode,t?r.nodeType===8?r.parentNode.insertBefore(e,t):r.insertBefore(e,t):(r.nodeType===8?(t=r.parentNode,t.insertBefore(e,r)):(t=r,t.appendChild(e)),r=r._reactRootContainer,r!=null||t.onclick!==null||(t.onclick=Qi));else if(o!==4&&(e=e.child,e!==null))for(Da(e,t,r),e=e.sibling;e!==null;)Da(e,t,r),e=e.sibling}function Oa(e,t,r){var o=e.tag;if(o===5||o===6)e=e.stateNode,t?r.insertBefore(e,t):r.appendChild(e);else if(o!==4&&(e=e.child,e!==null))for(Oa(e,t,r),e=e.sibling;e!==null;)Oa(e,t,r),e=e.sibling}var je=null,It=!1;function mn(e,t,r){for(r=r.child;r!==null;)_d(e,t,r),r=r.sibling}function _d(e,t,r){if(Rt&&typeof Rt.onCommitFiberUnmount=="function")try{Rt.onCommitFiberUnmount(Ai,r)}catch{}switch(r.tag){case 5:Be||yr(r,t);case 6:var o=je,a=It;je=null,mn(e,t,r),je=o,It=a,je!==null&&(It?(e=je,r=r.stateNode,e.nodeType===8?e.parentNode.removeChild(r):e.removeChild(r)):je.removeChild(r.stateNode));break;case 18:je!==null&&(It?(e=je,r=r.stateNode,e.nodeType===8?qo(e.parentNode,r):e.nodeType===1&&qo(e,r),Fr(e)):qo(je,r.stateNode));break;case 4:o=je,a=It,je=r.stateNode.containerInfo,It=!0,mn(e,t,r),je=o,It=a;break;case 0:case 11:case 14:case 15:if(!Be&&(o=r.updateQueue,o!==null&&(o=o.lastEffect,o!==null))){a=o=o.next;do{var u=a,d=u.destroy;u=u.tag,d!==void 0&&((u&2)!==0||(u&4)!==0)&&Ma(r,t,d),a=a.next}while(a!==o)}mn(e,t,r);break;case 1:if(!Be&&(yr(r,t),o=r.stateNode,typeof o.componentWillUnmount=="function"))try{o.props=r.memoizedProps,o.state=r.memoizedState,o.componentWillUnmount()}catch(m){Se(r,t,m)}mn(e,t,r);break;case 21:mn(e,t,r);break;case 22:r.mode&1?(Be=(o=Be)||r.memoizedState!==null,mn(e,t,r),Be=o):mn(e,t,r);break;default:mn(e,t,r)}}function kd(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var r=e.stateNode;r===null&&(r=e.stateNode=new Wm),t.forEach(function(o){var a=tg.bind(null,e,o);r.has(o)||(r.add(o),o.then(a,a))})}}function Tt(e,t){var r=t.deletions;if(r!==null)for(var o=0;o<r.length;o++){var a=r[o];try{var u=e,d=t,m=d;e:for(;m!==null;){switch(m.tag){case 5:je=m.stateNode,It=!1;break e;case 3:je=m.stateNode.containerInfo,It=!0;break e;case 4:je=m.stateNode.containerInfo,It=!0;break e}m=m.return}if(je===null)throw Error(s(160));_d(u,d,a),je=null,It=!1;var g=a.alternate;g!==null&&(g.return=null),a.return=null}catch(E){Se(a,t,E)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)Sd(t,e),t=t.sibling}function Sd(e,t){var r=e.alternate,o=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(Tt(t,e),Dt(e),o&4){try{li(3,e,e.return),vs(3,e)}catch(U){Se(e,e.return,U)}try{li(5,e,e.return)}catch(U){Se(e,e.return,U)}}break;case 1:Tt(t,e),Dt(e),o&512&&r!==null&&yr(r,r.return);break;case 5:if(Tt(t,e),Dt(e),o&512&&r!==null&&yr(r,r.return),e.flags&32){var a=e.stateNode;try{Nr(a,"")}catch(U){Se(e,e.return,U)}}if(o&4&&(a=e.stateNode,a!=null)){var u=e.memoizedProps,d=r!==null?r.memoizedProps:u,m=e.type,g=e.updateQueue;if(e.updateQueue=null,g!==null)try{m==="input"&&u.type==="radio"&&u.name!=null&&Yl(a,u),fo(m,d);var E=fo(m,u);for(d=0;d<g.length;d+=2){var P=g[d],N=g[d+1];P==="style"?iu(a,N):P==="dangerouslySetInnerHTML"?nu(a,N):P==="children"?Nr(a,N):tt(a,P,N,E)}switch(m){case"input":oo(a,u);break;case"textarea":Zl(a,u);break;case"select":var C=a._wrapperState.wasMultiple;a._wrapperState.wasMultiple=!!u.multiple;var D=u.value;D!=null?Yn(a,!!u.multiple,D,!1):C!==!!u.multiple&&(u.defaultValue!=null?Yn(a,!!u.multiple,u.defaultValue,!0):Yn(a,!!u.multiple,u.multiple?[]:"",!1))}a[Jr]=u}catch(U){Se(e,e.return,U)}}break;case 6:if(Tt(t,e),Dt(e),o&4){if(e.stateNode===null)throw Error(s(162));a=e.stateNode,u=e.memoizedProps;try{a.nodeValue=u}catch(U){Se(e,e.return,U)}}break;case 3:if(Tt(t,e),Dt(e),o&4&&r!==null&&r.memoizedState.isDehydrated)try{Fr(t.containerInfo)}catch(U){Se(e,e.return,U)}break;case 4:Tt(t,e),Dt(e);break;case 13:Tt(t,e),Dt(e),a=e.child,a.flags&8192&&(u=a.memoizedState!==null,a.stateNode.isHidden=u,!u||a.alternate!==null&&a.alternate.memoizedState!==null||(ba=Ie())),o&4&&kd(e);break;case 22:if(P=r!==null&&r.memoizedState!==null,e.mode&1?(Be=(E=Be)||P,Tt(t,e),Be=E):Tt(t,e),Dt(e),o&8192){if(E=e.memoizedState!==null,(e.stateNode.isHidden=E)&&!P&&(e.mode&1)!==0)for(j=e,P=e.child;P!==null;){for(N=j=P;j!==null;){switch(C=j,D=C.child,C.tag){case 0:case 11:case 14:case 15:li(4,C,C.return);break;case 1:yr(C,C.return);var b=C.stateNode;if(typeof b.componentWillUnmount=="function"){o=C,r=C.return;try{t=o,b.props=t.memoizedProps,b.state=t.memoizedState,b.componentWillUnmount()}catch(U){Se(o,r,U)}}break;case 5:yr(C,C.return);break;case 22:if(C.memoizedState!==null){Td(N);continue}}D!==null?(D.return=C,j=D):Td(N)}P=P.sibling}e:for(P=null,N=e;;){if(N.tag===5){if(P===null){P=N;try{a=N.stateNode,E?(u=a.style,typeof u.setProperty=="function"?u.setProperty("display","none","important"):u.display="none"):(m=N.stateNode,g=N.memoizedProps.style,d=g!=null&&g.hasOwnProperty("display")?g.display:null,m.style.display=ru("display",d))}catch(U){Se(e,e.return,U)}}}else if(N.tag===6){if(P===null)try{N.stateNode.nodeValue=E?"":N.memoizedProps}catch(U){Se(e,e.return,U)}}else if((N.tag!==22&&N.tag!==23||N.memoizedState===null||N===e)&&N.child!==null){N.child.return=N,N=N.child;continue}if(N===e)break e;for(;N.sibling===null;){if(N.return===null||N.return===e)break e;P===N&&(P=null),N=N.return}P===N&&(P=null),N.sibling.return=N.return,N=N.sibling}}break;case 19:Tt(t,e),Dt(e),o&4&&kd(e);break;case 21:break;default:Tt(t,e),Dt(e)}}function Dt(e){var t=e.flags;if(t&2){try{e:{for(var r=e.return;r!==null;){if(vd(r)){var o=r;break e}r=r.return}throw Error(s(160))}switch(o.tag){case 5:var a=o.stateNode;o.flags&32&&(Nr(a,""),o.flags&=-33);var u=wd(e);Oa(e,u,a);break;case 3:case 4:var d=o.stateNode.containerInfo,m=wd(e);Da(e,m,d);break;default:throw Error(s(161))}}catch(g){Se(e,e.return,g)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Km(e,t,r){j=e,Ed(e)}function Ed(e,t,r){for(var o=(e.mode&1)!==0;j!==null;){var a=j,u=a.child;if(a.tag===22&&o){var d=a.memoizedState!==null||ys;if(!d){var m=a.alternate,g=m!==null&&m.memoizedState!==null||Be;m=ys;var E=Be;if(ys=d,(Be=g)&&!E)for(j=a;j!==null;)d=j,g=d.child,d.tag===22&&d.memoizedState!==null?Cd(a):g!==null?(g.return=d,j=g):Cd(a);for(;u!==null;)j=u,Ed(u),u=u.sibling;j=a,ys=m,Be=E}Id(e)}else(a.subtreeFlags&8772)!==0&&u!==null?(u.return=a,j=u):Id(e)}}function Id(e){for(;j!==null;){var t=j;if((t.flags&8772)!==0){var r=t.alternate;try{if((t.flags&8772)!==0)switch(t.tag){case 0:case 11:case 15:Be||vs(5,t);break;case 1:var o=t.stateNode;if(t.flags&4&&!Be)if(r===null)o.componentDidMount();else{var a=t.elementType===t.type?r.memoizedProps:Et(t.type,r.memoizedProps);o.componentDidUpdate(a,r.memoizedState,o.__reactInternalSnapshotBeforeUpdate)}var u=t.updateQueue;u!==null&&Tc(t,u,o);break;case 3:var d=t.updateQueue;if(d!==null){if(r=null,t.child!==null)switch(t.child.tag){case 5:r=t.child.stateNode;break;case 1:r=t.child.stateNode}Tc(t,d,r)}break;case 5:var m=t.stateNode;if(r===null&&t.flags&4){r=m;var g=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":g.autoFocus&&r.focus();break;case"img":g.src&&(r.src=g.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var E=t.alternate;if(E!==null){var P=E.memoizedState;if(P!==null){var N=P.dehydrated;N!==null&&Fr(N)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(s(163))}Be||t.flags&512&&La(t)}catch(C){Se(t,t.return,C)}}if(t===e){j=null;break}if(r=t.sibling,r!==null){r.return=t.return,j=r;break}j=t.return}}function Td(e){for(;j!==null;){var t=j;if(t===e){j=null;break}var r=t.sibling;if(r!==null){r.return=t.return,j=r;break}j=t.return}}function Cd(e){for(;j!==null;){var t=j;try{switch(t.tag){case 0:case 11:case 15:var r=t.return;try{vs(4,t)}catch(g){Se(t,r,g)}break;case 1:var o=t.stateNode;if(typeof o.componentDidMount=="function"){var a=t.return;try{o.componentDidMount()}catch(g){Se(t,a,g)}}var u=t.return;try{La(t)}catch(g){Se(t,u,g)}break;case 5:var d=t.return;try{La(t)}catch(g){Se(t,d,g)}}}catch(g){Se(t,t.return,g)}if(t===e){j=null;break}var m=t.sibling;if(m!==null){m.return=t.return,j=m;break}j=t.return}}var qm=Math.ceil,ws=Ee.ReactCurrentDispatcher,ja=Ee.ReactCurrentOwner,ht=Ee.ReactCurrentBatchConfig,re=0,Me=null,xe=null,ze=0,at=0,vr=cn(0),Re=0,ui=null,On=0,_s=0,za=0,ci=null,Je=null,ba=0,wr=1/0,Qt=null,ks=!1,Ua=null,gn=null,Ss=!1,yn=null,Es=0,di=0,Fa=null,Is=-1,Ts=0;function Ve(){return(re&6)!==0?Ie():Is!==-1?Is:Is=Ie()}function vn(e){return(e.mode&1)===0?1:(re&2)!==0&&ze!==0?ze&-ze:Am.transition!==null?(Ts===0&&(Ts=wu()),Ts):(e=ue,e!==0||(e=window.event,e=e===void 0?16:Pu(e.type)),e)}function Ct(e,t,r,o){if(50<di)throw di=0,Fa=null,Error(s(185));Or(e,r,o),((re&2)===0||e!==Me)&&(e===Me&&((re&2)===0&&(_s|=r),Re===4&&wn(e,ze)),Xe(e,o),r===1&&re===0&&(t.mode&1)===0&&(wr=Ie()+500,Zi&&fn()))}function Xe(e,t){var r=e.callbackNode;Ap(e,t);var o=Di(e,e===Me?ze:0);if(o===0)r!==null&&gu(r),e.callbackNode=null,e.callbackPriority=0;else if(t=o&-o,e.callbackPriority!==t){if(r!=null&&gu(r),t===1)e.tag===0?Rm(Pd.bind(null,e)):hc(Pd.bind(null,e)),Cm(function(){(re&6)===0&&fn()}),r=null;else{switch(_u(o)){case 1:r=wo;break;case 4:r=yu;break;case 16:r=Ri;break;case 536870912:r=vu;break;default:r=Ri}r=jd(r,xd.bind(null,e))}e.callbackPriority=t,e.callbackNode=r}}function xd(e,t){if(Is=-1,Ts=0,(re&6)!==0)throw Error(s(327));var r=e.callbackNode;if(_r()&&e.callbackNode!==r)return null;var o=Di(e,e===Me?ze:0);if(o===0)return null;if((o&30)!==0||(o&e.expiredLanes)!==0||t)t=Cs(e,o);else{t=o;var a=re;re|=2;var u=Rd();(Me!==e||ze!==t)&&(Qt=null,wr=Ie()+500,zn(e,t));do try{Jm();break}catch(m){Nd(e,m)}while(!0);ia(),ws.current=u,re=a,xe!==null?t=0:(Me=null,ze=0,t=Re)}if(t!==0){if(t===2&&(a=_o(e),a!==0&&(o=a,t=Ba(e,a))),t===1)throw r=ui,zn(e,0),wn(e,o),Xe(e,Ie()),r;if(t===6)wn(e,o);else{if(a=e.current.alternate,(o&30)===0&&!Qm(a)&&(t=Cs(e,o),t===2&&(u=_o(e),u!==0&&(o=u,t=Ba(e,u))),t===1))throw r=ui,zn(e,0),wn(e,o),Xe(e,Ie()),r;switch(e.finishedWork=a,e.finishedLanes=o,t){case 0:case 1:throw Error(s(345));case 2:bn(e,Je,Qt);break;case 3:if(wn(e,o),(o&130023424)===o&&(t=ba+500-Ie(),10<t)){if(Di(e,0)!==0)break;if(a=e.suspendedLanes,(a&o)!==o){Ve(),e.pingedLanes|=e.suspendedLanes&a;break}e.timeoutHandle=Ko(bn.bind(null,e,Je,Qt),t);break}bn(e,Je,Qt);break;case 4:if(wn(e,o),(o&4194240)===o)break;for(t=e.eventTimes,a=-1;0<o;){var d=31-_t(o);u=1<<d,d=t[d],d>a&&(a=d),o&=~u}if(o=a,o=Ie()-o,o=(120>o?120:480>o?480:1080>o?1080:1920>o?1920:3e3>o?3e3:4320>o?4320:1960*qm(o/1960))-o,10<o){e.timeoutHandle=Ko(bn.bind(null,e,Je,Qt),o);break}bn(e,Je,Qt);break;case 5:bn(e,Je,Qt);break;default:throw Error(s(329))}}}return Xe(e,Ie()),e.callbackNode===r?xd.bind(null,e):null}function Ba(e,t){var r=ci;return e.current.memoizedState.isDehydrated&&(zn(e,t).flags|=256),e=Cs(e,t),e!==2&&(t=Je,Je=r,t!==null&&$a(t)),e}function $a(e){Je===null?Je=e:Je.push.apply(Je,e)}function Qm(e){for(var t=e;;){if(t.flags&16384){var r=t.updateQueue;if(r!==null&&(r=r.stores,r!==null))for(var o=0;o<r.length;o++){var a=r[o],u=a.getSnapshot;a=a.value;try{if(!kt(u(),a))return!1}catch{return!1}}}if(r=t.child,t.subtreeFlags&16384&&r!==null)r.return=t,t=r;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function wn(e,t){for(t&=~za,t&=~_s,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var r=31-_t(t),o=1<<r;e[r]=-1,t&=~o}}function Pd(e){if((re&6)!==0)throw Error(s(327));_r();var t=Di(e,0);if((t&1)===0)return Xe(e,Ie()),null;var r=Cs(e,t);if(e.tag!==0&&r===2){var o=_o(e);o!==0&&(t=o,r=Ba(e,o))}if(r===1)throw r=ui,zn(e,0),wn(e,t),Xe(e,Ie()),r;if(r===6)throw Error(s(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,bn(e,Je,Qt),Xe(e,Ie()),null}function Va(e,t){var r=re;re|=1;try{return e(t)}finally{re=r,re===0&&(wr=Ie()+500,Zi&&fn())}}function jn(e){yn!==null&&yn.tag===0&&(re&6)===0&&_r();var t=re;re|=1;var r=ht.transition,o=ue;try{if(ht.transition=null,ue=1,e)return e()}finally{ue=o,ht.transition=r,re=t,(re&6)===0&&fn()}}function Ha(){at=vr.current,me(vr)}function zn(e,t){e.finishedWork=null,e.finishedLanes=0;var r=e.timeoutHandle;if(r!==-1&&(e.timeoutHandle=-1,Tm(r)),xe!==null)for(r=xe.return;r!==null;){var o=r;switch(Zo(o),o.tag){case 1:o=o.type.childContextTypes,o!=null&&Ji();break;case 3:mr(),me(qe),me(be),fa();break;case 5:ca(o);break;case 4:mr();break;case 13:me(ve);break;case 19:me(ve);break;case 10:sa(o.type._context);break;case 22:case 23:Ha()}r=r.return}if(Me=e,xe=e=_n(e.current,null),ze=at=t,Re=0,ui=null,za=_s=On=0,Je=ci=null,Mn!==null){for(t=0;t<Mn.length;t++)if(r=Mn[t],o=r.interleaved,o!==null){r.interleaved=null;var a=o.next,u=r.pending;if(u!==null){var d=u.next;u.next=a,o.next=d}r.pending=o}Mn=null}return e}function Nd(e,t){do{var r=xe;try{if(ia(),us.current=hs,cs){for(var o=we.memoizedState;o!==null;){var a=o.queue;a!==null&&(a.pending=null),o=o.next}cs=!1}if(Dn=0,Ae=Ne=we=null,ri=!1,ii=0,ja.current=null,r===null||r.return===null){Re=1,ui=t,xe=null;break}e:{var u=e,d=r.return,m=r,g=t;if(t=ze,m.flags|=32768,g!==null&&typeof g=="object"&&typeof g.then=="function"){var E=g,P=m,N=P.tag;if((P.mode&1)===0&&(N===0||N===11||N===15)){var C=P.alternate;C?(P.updateQueue=C.updateQueue,P.memoizedState=C.memoizedState,P.lanes=C.lanes):(P.updateQueue=null,P.memoizedState=null)}var D=ed(d);if(D!==null){D.flags&=-257,td(D,d,m,u,t),D.mode&1&&Zc(u,E,t),t=D,g=E;var b=t.updateQueue;if(b===null){var U=new Set;U.add(g),t.updateQueue=U}else b.add(g);break e}else{if((t&1)===0){Zc(u,E,t),Wa();break e}g=Error(s(426))}}else if(ye&&m.mode&1){var Te=ed(d);if(Te!==null){(Te.flags&65536)===0&&(Te.flags|=256),td(Te,d,m,u,t),na(gr(g,m));break e}}u=g=gr(g,m),Re!==4&&(Re=2),ci===null?ci=[u]:ci.push(u),u=d;do{switch(u.tag){case 3:u.flags|=65536,t&=-t,u.lanes|=t;var k=Jc(u,g,t);Ic(u,k);break e;case 1:m=g;var y=u.type,S=u.stateNode;if((u.flags&128)===0&&(typeof y.getDerivedStateFromError=="function"||S!==null&&typeof S.componentDidCatch=="function"&&(gn===null||!gn.has(S)))){u.flags|=65536,t&=-t,u.lanes|=t;var R=Xc(u,m,t);Ic(u,R);break e}}u=u.return}while(u!==null)}Md(r)}catch(F){t=F,xe===r&&r!==null&&(xe=r=r.return);continue}break}while(!0)}function Rd(){var e=ws.current;return ws.current=hs,e===null?hs:e}function Wa(){(Re===0||Re===3||Re===2)&&(Re=4),Me===null||(On&268435455)===0&&(_s&268435455)===0||wn(Me,ze)}function Cs(e,t){var r=re;re|=2;var o=Rd();(Me!==e||ze!==t)&&(Qt=null,zn(e,t));do try{Ym();break}catch(a){Nd(e,a)}while(!0);if(ia(),re=r,ws.current=o,xe!==null)throw Error(s(261));return Me=null,ze=0,Re}function Ym(){for(;xe!==null;)Ad(xe)}function Jm(){for(;xe!==null&&!Sp();)Ad(xe)}function Ad(e){var t=Od(e.alternate,e,at);e.memoizedProps=e.pendingProps,t===null?Md(e):xe=t,ja.current=null}function Md(e){var t=e;do{var r=t.alternate;if(e=t.return,(t.flags&32768)===0){if(r=Vm(r,t,at),r!==null){xe=r;return}}else{if(r=Hm(r,t),r!==null){r.flags&=32767,xe=r;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{Re=6,xe=null;return}}if(t=t.sibling,t!==null){xe=t;return}xe=t=e}while(t!==null);Re===0&&(Re=5)}function bn(e,t,r){var o=ue,a=ht.transition;try{ht.transition=null,ue=1,Xm(e,t,r,o)}finally{ht.transition=a,ue=o}return null}function Xm(e,t,r,o){do _r();while(yn!==null);if((re&6)!==0)throw Error(s(327));r=e.finishedWork;var a=e.finishedLanes;if(r===null)return null;if(e.finishedWork=null,e.finishedLanes=0,r===e.current)throw Error(s(177));e.callbackNode=null,e.callbackPriority=0;var u=r.lanes|r.childLanes;if(Mp(e,u),e===Me&&(xe=Me=null,ze=0),(r.subtreeFlags&2064)===0&&(r.flags&2064)===0||Ss||(Ss=!0,jd(Ri,function(){return _r(),null})),u=(r.flags&15990)!==0,(r.subtreeFlags&15990)!==0||u){u=ht.transition,ht.transition=null;var d=ue;ue=1;var m=re;re|=4,ja.current=null,Gm(e,r),Sd(r,e),vm(Wo),zi=!!Ho,Wo=Ho=null,e.current=r,Km(r),Ep(),re=m,ue=d,ht.transition=u}else e.current=r;if(Ss&&(Ss=!1,yn=e,Es=a),u=e.pendingLanes,u===0&&(gn=null),Cp(r.stateNode),Xe(e,Ie()),t!==null)for(o=e.onRecoverableError,r=0;r<t.length;r++)a=t[r],o(a.value,{componentStack:a.stack,digest:a.digest});if(ks)throw ks=!1,e=Ua,Ua=null,e;return(Es&1)!==0&&e.tag!==0&&_r(),u=e.pendingLanes,(u&1)!==0?e===Fa?di++:(di=0,Fa=e):di=0,fn(),null}function _r(){if(yn!==null){var e=_u(Es),t=ht.transition,r=ue;try{if(ht.transition=null,ue=16>e?16:e,yn===null)var o=!1;else{if(e=yn,yn=null,Es=0,(re&6)!==0)throw Error(s(331));var a=re;for(re|=4,j=e.current;j!==null;){var u=j,d=u.child;if((j.flags&16)!==0){var m=u.deletions;if(m!==null){for(var g=0;g<m.length;g++){var E=m[g];for(j=E;j!==null;){var P=j;switch(P.tag){case 0:case 11:case 15:li(8,P,u)}var N=P.child;if(N!==null)N.return=P,j=N;else for(;j!==null;){P=j;var C=P.sibling,D=P.return;if(yd(P),P===E){j=null;break}if(C!==null){C.return=D,j=C;break}j=D}}}var b=u.alternate;if(b!==null){var U=b.child;if(U!==null){b.child=null;do{var Te=U.sibling;U.sibling=null,U=Te}while(U!==null)}}j=u}}if((u.subtreeFlags&2064)!==0&&d!==null)d.return=u,j=d;else e:for(;j!==null;){if(u=j,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:li(9,u,u.return)}var k=u.sibling;if(k!==null){k.return=u.return,j=k;break e}j=u.return}}var y=e.current;for(j=y;j!==null;){d=j;var S=d.child;if((d.subtreeFlags&2064)!==0&&S!==null)S.return=d,j=S;else e:for(d=y;j!==null;){if(m=j,(m.flags&2048)!==0)try{switch(m.tag){case 0:case 11:case 15:vs(9,m)}}catch(F){Se(m,m.return,F)}if(m===d){j=null;break e}var R=m.sibling;if(R!==null){R.return=m.return,j=R;break e}j=m.return}}if(re=a,fn(),Rt&&typeof Rt.onPostCommitFiberRoot=="function")try{Rt.onPostCommitFiberRoot(Ai,e)}catch{}o=!0}return o}finally{ue=r,ht.transition=t}}return!1}function Ld(e,t,r){t=gr(r,t),t=Jc(e,t,1),e=pn(e,t,1),t=Ve(),e!==null&&(Or(e,1,t),Xe(e,t))}function Se(e,t,r){if(e.tag===3)Ld(e,e,r);else for(;t!==null;){if(t.tag===3){Ld(t,e,r);break}else if(t.tag===1){var o=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof o.componentDidCatch=="function"&&(gn===null||!gn.has(o))){e=gr(r,e),e=Xc(t,e,1),t=pn(t,e,1),e=Ve(),t!==null&&(Or(t,1,e),Xe(t,e));break}}t=t.return}}function Zm(e,t,r){var o=e.pingCache;o!==null&&o.delete(t),t=Ve(),e.pingedLanes|=e.suspendedLanes&r,Me===e&&(ze&r)===r&&(Re===4||Re===3&&(ze&130023424)===ze&&500>Ie()-ba?zn(e,0):za|=r),Xe(e,t)}function Dd(e,t){t===0&&((e.mode&1)===0?t=1:(t=Li,Li<<=1,(Li&130023424)===0&&(Li=4194304)));var r=Ve();e=Gt(e,t),e!==null&&(Or(e,t,r),Xe(e,r))}function eg(e){var t=e.memoizedState,r=0;t!==null&&(r=t.retryLane),Dd(e,r)}function tg(e,t){var r=0;switch(e.tag){case 13:var o=e.stateNode,a=e.memoizedState;a!==null&&(r=a.retryLane);break;case 19:o=e.stateNode;break;default:throw Error(s(314))}o!==null&&o.delete(t),Dd(e,r)}var Od;Od=function(e,t,r){if(e!==null)if(e.memoizedProps!==t.pendingProps||qe.current)Ye=!0;else{if((e.lanes&r)===0&&(t.flags&128)===0)return Ye=!1,$m(e,t,r);Ye=(e.flags&131072)!==0}else Ye=!1,ye&&(t.flags&1048576)!==0&&pc(t,ts,t.index);switch(t.lanes=0,t.tag){case 2:var o=t.type;gs(e,t),e=t.pendingProps;var a=lr(t,be.current);pr(t,r),a=ma(null,t,o,e,a,r);var u=ga();return t.flags|=1,typeof a=="object"&&a!==null&&typeof a.render=="function"&&a.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,Qe(o)?(u=!0,Xi(t)):u=!1,t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,la(t),a.updater=ps,t.stateNode=a,a._reactInternals=t,Sa(t,o,e,r),t=Ca(null,t,o,!0,u,r)):(t.tag=0,ye&&u&&Xo(t),$e(null,t,a,r),t=t.child),t;case 16:o=t.elementType;e:{switch(gs(e,t),e=t.pendingProps,a=o._init,o=a(o._payload),t.type=o,a=t.tag=rg(o),e=Et(o,e),a){case 0:t=Ta(null,t,o,e,r);break e;case 1:t=ad(null,t,o,e,r);break e;case 11:t=nd(null,t,o,e,r);break e;case 14:t=rd(null,t,o,Et(o.type,e),r);break e}throw Error(s(306,o,""))}return t;case 0:return o=t.type,a=t.pendingProps,a=t.elementType===o?a:Et(o,a),Ta(e,t,o,a,r);case 1:return o=t.type,a=t.pendingProps,a=t.elementType===o?a:Et(o,a),ad(e,t,o,a,r);case 3:e:{if(ld(t),e===null)throw Error(s(387));o=t.pendingProps,u=t.memoizedState,a=u.element,Ec(e,t),as(t,o,null,r);var d=t.memoizedState;if(o=d.element,u.isDehydrated)if(u={element:o,isDehydrated:!1,cache:d.cache,pendingSuspenseBoundaries:d.pendingSuspenseBoundaries,transitions:d.transitions},t.updateQueue.baseState=u,t.memoizedState=u,t.flags&256){a=gr(Error(s(423)),t),t=ud(e,t,o,r,a);break e}else if(o!==a){a=gr(Error(s(424)),t),t=ud(e,t,o,r,a);break e}else for(ot=un(t.stateNode.containerInfo.firstChild),st=t,ye=!0,St=null,r=kc(t,null,o,r),t.child=r;r;)r.flags=r.flags&-3|4096,r=r.sibling;else{if(dr(),o===a){t=qt(e,t,r);break e}$e(e,t,o,r)}t=t.child}return t;case 5:return Cc(t),e===null&&ta(t),o=t.type,a=t.pendingProps,u=e!==null?e.memoizedProps:null,d=a.children,Go(o,a)?d=null:u!==null&&Go(o,u)&&(t.flags|=32),od(e,t),$e(e,t,d,r),t.child;case 6:return e===null&&ta(t),null;case 13:return cd(e,t,r);case 4:return ua(t,t.stateNode.containerInfo),o=t.pendingProps,e===null?t.child=fr(t,null,o,r):$e(e,t,o,r),t.child;case 11:return o=t.type,a=t.pendingProps,a=t.elementType===o?a:Et(o,a),nd(e,t,o,a,r);case 7:return $e(e,t,t.pendingProps,r),t.child;case 8:return $e(e,t,t.pendingProps.children,r),t.child;case 12:return $e(e,t,t.pendingProps.children,r),t.child;case 10:e:{if(o=t.type._context,a=t.pendingProps,u=t.memoizedProps,d=a.value,fe(is,o._currentValue),o._currentValue=d,u!==null)if(kt(u.value,d)){if(u.children===a.children&&!qe.current){t=qt(e,t,r);break e}}else for(u=t.child,u!==null&&(u.return=t);u!==null;){var m=u.dependencies;if(m!==null){d=u.child;for(var g=m.firstContext;g!==null;){if(g.context===o){if(u.tag===1){g=Kt(-1,r&-r),g.tag=2;var E=u.updateQueue;if(E!==null){E=E.shared;var P=E.pending;P===null?g.next=g:(g.next=P.next,P.next=g),E.pending=g}}u.lanes|=r,g=u.alternate,g!==null&&(g.lanes|=r),oa(u.return,r,t),m.lanes|=r;break}g=g.next}}else if(u.tag===10)d=u.type===t.type?null:u.child;else if(u.tag===18){if(d=u.return,d===null)throw Error(s(341));d.lanes|=r,m=d.alternate,m!==null&&(m.lanes|=r),oa(d,r,t),d=u.sibling}else d=u.child;if(d!==null)d.return=u;else for(d=u;d!==null;){if(d===t){d=null;break}if(u=d.sibling,u!==null){u.return=d.return,d=u;break}d=d.return}u=d}$e(e,t,a.children,r),t=t.child}return t;case 9:return a=t.type,o=t.pendingProps.children,pr(t,r),a=dt(a),o=o(a),t.flags|=1,$e(e,t,o,r),t.child;case 14:return o=t.type,a=Et(o,t.pendingProps),a=Et(o.type,a),rd(e,t,o,a,r);case 15:return id(e,t,t.type,t.pendingProps,r);case 17:return o=t.type,a=t.pendingProps,a=t.elementType===o?a:Et(o,a),gs(e,t),t.tag=1,Qe(o)?(e=!0,Xi(t)):e=!1,pr(t,r),Qc(t,o,a),Sa(t,o,a,r),Ca(null,t,o,!0,e,r);case 19:return fd(e,t,r);case 22:return sd(e,t,r)}throw Error(s(156,t.tag))};function jd(e,t){return mu(e,t)}function ng(e,t,r,o){this.tag=e,this.key=r,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=o,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function pt(e,t,r,o){return new ng(e,t,r,o)}function Ga(e){return e=e.prototype,!(!e||!e.isReactComponent)}function rg(e){if(typeof e=="function")return Ga(e)?1:0;if(e!=null){if(e=e.$$typeof,e===$)return 11;if(e===Ge)return 14}return 2}function _n(e,t){var r=e.alternate;return r===null?(r=pt(e.tag,t,e.key,e.mode),r.elementType=e.elementType,r.type=e.type,r.stateNode=e.stateNode,r.alternate=e,e.alternate=r):(r.pendingProps=t,r.type=e.type,r.flags=0,r.subtreeFlags=0,r.deletions=null),r.flags=e.flags&14680064,r.childLanes=e.childLanes,r.lanes=e.lanes,r.child=e.child,r.memoizedProps=e.memoizedProps,r.memoizedState=e.memoizedState,r.updateQueue=e.updateQueue,t=e.dependencies,r.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},r.sibling=e.sibling,r.index=e.index,r.ref=e.ref,r}function xs(e,t,r,o,a,u){var d=2;if(o=e,typeof e=="function")Ga(e)&&(d=1);else if(typeof e=="string")d=5;else e:switch(e){case Oe:return Un(r.children,a,u,t);case We:d=8,a|=8;break;case wt:return e=pt(12,r,t,a|2),e.elementType=wt,e.lanes=u,e;case Y:return e=pt(13,r,t,a),e.elementType=Y,e.lanes=u,e;case J:return e=pt(19,r,t,a),e.elementType=J,e.lanes=u,e;case ke:return Ps(r,a,u,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case lt:d=10;break e;case Nt:d=9;break e;case $:d=11;break e;case Ge:d=14;break e;case Ke:d=16,o=null;break e}throw Error(s(130,e==null?e:typeof e,""))}return t=pt(d,r,t,a),t.elementType=e,t.type=o,t.lanes=u,t}function Un(e,t,r,o){return e=pt(7,e,o,t),e.lanes=r,e}function Ps(e,t,r,o){return e=pt(22,e,o,t),e.elementType=ke,e.lanes=r,e.stateNode={isHidden:!1},e}function Ka(e,t,r){return e=pt(6,e,null,t),e.lanes=r,e}function qa(e,t,r){return t=pt(4,e.children!==null?e.children:[],e.key,t),t.lanes=r,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function ig(e,t,r,o,a){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=ko(0),this.expirationTimes=ko(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ko(0),this.identifierPrefix=o,this.onRecoverableError=a,this.mutableSourceEagerHydrationData=null}function Qa(e,t,r,o,a,u,d,m,g){return e=new ig(e,t,r,m,g),t===1?(t=1,u===!0&&(t|=8)):t=0,u=pt(3,null,null,t),e.current=u,u.stateNode=e,u.memoizedState={element:o,isDehydrated:r,cache:null,transitions:null,pendingSuspenseBoundaries:null},la(u),e}function sg(e,t,r){var o=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Ce,key:o==null?null:""+o,children:e,containerInfo:t,implementation:r}}function zd(e){if(!e)return dn;e=e._reactInternals;e:{if(xn(e)!==e||e.tag!==1)throw Error(s(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(Qe(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(s(171))}if(e.tag===1){var r=e.type;if(Qe(r))return dc(e,r,t)}return t}function bd(e,t,r,o,a,u,d,m,g){return e=Qa(r,o,!0,e,a,u,d,m,g),e.context=zd(null),r=e.current,o=Ve(),a=vn(r),u=Kt(o,a),u.callback=t??null,pn(r,u,a),e.current.lanes=a,Or(e,a,o),Xe(e,o),e}function Ns(e,t,r,o){var a=t.current,u=Ve(),d=vn(a);return r=zd(r),t.context===null?t.context=r:t.pendingContext=r,t=Kt(u,d),t.payload={element:e},o=o===void 0?null:o,o!==null&&(t.callback=o),e=pn(a,t,d),e!==null&&(Ct(e,a,d,u),os(e,a,d)),d}function Rs(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Ud(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var r=e.retryLane;e.retryLane=r!==0&&r<t?r:t}}function Ya(e,t){Ud(e,t),(e=e.alternate)&&Ud(e,t)}function og(){return null}var Fd=typeof reportError=="function"?reportError:function(e){console.error(e)};function Ja(e){this._internalRoot=e}As.prototype.render=Ja.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(s(409));Ns(e,t,null,null)},As.prototype.unmount=Ja.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;jn(function(){Ns(null,e,null,null)}),t[$t]=null}};function As(e){this._internalRoot=e}As.prototype.unstable_scheduleHydration=function(e){if(e){var t=Eu();e={blockedOn:null,target:e,priority:t};for(var r=0;r<on.length&&t!==0&&t<on[r].priority;r++);on.splice(r,0,e),r===0&&Cu(e)}};function Xa(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Ms(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function Bd(){}function ag(e,t,r,o,a){if(a){if(typeof o=="function"){var u=o;o=function(){var E=Rs(d);u.call(E)}}var d=bd(t,o,e,0,null,!1,!1,"",Bd);return e._reactRootContainer=d,e[$t]=d.current,Qr(e.nodeType===8?e.parentNode:e),jn(),d}for(;a=e.lastChild;)e.removeChild(a);if(typeof o=="function"){var m=o;o=function(){var E=Rs(g);m.call(E)}}var g=Qa(e,0,!1,null,null,!1,!1,"",Bd);return e._reactRootContainer=g,e[$t]=g.current,Qr(e.nodeType===8?e.parentNode:e),jn(function(){Ns(t,g,r,o)}),g}function Ls(e,t,r,o,a){var u=r._reactRootContainer;if(u){var d=u;if(typeof a=="function"){var m=a;a=function(){var g=Rs(d);m.call(g)}}Ns(t,d,e,a)}else d=ag(r,t,e,a,o);return Rs(d)}ku=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var r=Dr(t.pendingLanes);r!==0&&(So(t,r|1),Xe(t,Ie()),(re&6)===0&&(wr=Ie()+500,fn()))}break;case 13:jn(function(){var o=Gt(e,1);if(o!==null){var a=Ve();Ct(o,e,1,a)}}),Ya(e,1)}},Eo=function(e){if(e.tag===13){var t=Gt(e,134217728);if(t!==null){var r=Ve();Ct(t,e,134217728,r)}Ya(e,134217728)}},Su=function(e){if(e.tag===13){var t=vn(e),r=Gt(e,t);if(r!==null){var o=Ve();Ct(r,e,t,o)}Ya(e,t)}},Eu=function(){return ue},Iu=function(e,t){var r=ue;try{return ue=e,t()}finally{ue=r}},mo=function(e,t,r){switch(t){case"input":if(oo(e,r),t=r.name,r.type==="radio"&&t!=null){for(r=e;r.parentNode;)r=r.parentNode;for(r=r.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<r.length;t++){var o=r[t];if(o!==e&&o.form===e.form){var a=Yi(o);if(!a)throw Error(s(90));ql(o),oo(o,a)}}}break;case"textarea":Zl(e,r);break;case"select":t=r.value,t!=null&&Yn(e,!!r.multiple,t,!1)}},lu=Va,uu=jn;var lg={usingClientEntryPoint:!1,Events:[Xr,or,Yi,ou,au,Va]},fi={findFiberByHostInstance:Pn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},ug={bundleType:fi.bundleType,version:fi.version,rendererPackageName:fi.rendererPackageName,rendererConfig:fi.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Ee.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=hu(e),e===null?null:e.stateNode},findFiberByHostInstance:fi.findFiberByHostInstance||og,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Ds=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Ds.isDisabled&&Ds.supportsFiber)try{Ai=Ds.inject(ug),Rt=Ds}catch{}}return Ze.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=lg,Ze.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Xa(t))throw Error(s(200));return sg(e,t,null,r)},Ze.createRoot=function(e,t){if(!Xa(e))throw Error(s(299));var r=!1,o="",a=Fd;return t!=null&&(t.unstable_strictMode===!0&&(r=!0),t.identifierPrefix!==void 0&&(o=t.identifierPrefix),t.onRecoverableError!==void 0&&(a=t.onRecoverableError)),t=Qa(e,1,!1,null,null,r,!1,o,a),e[$t]=t.current,Qr(e.nodeType===8?e.parentNode:e),new Ja(t)},Ze.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(s(188)):(e=Object.keys(e).join(","),Error(s(268,e)));return e=hu(t),e=e===null?null:e.stateNode,e},Ze.flushSync=function(e){return jn(e)},Ze.hydrate=function(e,t,r){if(!Ms(t))throw Error(s(200));return Ls(null,e,t,!0,r)},Ze.hydrateRoot=function(e,t,r){if(!Xa(e))throw Error(s(405));var o=r!=null&&r.hydratedSources||null,a=!1,u="",d=Fd;if(r!=null&&(r.unstable_strictMode===!0&&(a=!0),r.identifierPrefix!==void 0&&(u=r.identifierPrefix),r.onRecoverableError!==void 0&&(d=r.onRecoverableError)),t=bd(t,null,e,1,r??null,a,!1,u,d),e[$t]=t.current,Qr(e),o)for(e=0;e<o.length;e++)r=o[e],a=r._getVersion,a=a(r._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[r,a]:t.mutableSourceEagerHydrationData.push(r,a);return new As(t)},Ze.render=function(e,t,r){if(!Ms(t))throw Error(s(200));return Ls(null,e,t,!1,r)},Ze.unmountComponentAtNode=function(e){if(!Ms(e))throw Error(s(40));return e._reactRootContainer?(jn(function(){Ls(null,null,e,!1,function(){e._reactRootContainer=null,e[$t]=null})}),!0):!1},Ze.unstable_batchedUpdates=Va,Ze.unstable_renderSubtreeIntoContainer=function(e,t,r,o){if(!Ms(r))throw Error(s(200));if(e==null||e._reactInternals===void 0)throw Error(s(38));return Ls(e,t,r,!1,o)},Ze.version="18.3.1-next-f1338f8080-20240426",Ze}var Qd;function vg(){if(Qd)return tl.exports;Qd=1;function i(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i)}catch(n){console.error(n)}}return i(),tl.exports=yg(),tl.exports}var Yd;function wg(){if(Yd)return Os;Yd=1;var i=vg();return Os.createRoot=i.createRoot,Os.hydrateRoot=i.hydrateRoot,Os}var _g=wg();const kg=Ff(_g),Sg="modulepreload",Eg=function(i){return"/"+i},Jd={},_e=function(n,s,l){let c=Promise.resolve();if(s&&s.length>0){let h=function(I){return Promise.all(I.map(A=>Promise.resolve(A).then(M=>({status:"fulfilled",value:M}),M=>({status:"rejected",reason:M}))))};document.getElementsByTagName("link");const v=document.querySelector("meta[property=csp-nonce]"),w=(v==null?void 0:v.nonce)||(v==null?void 0:v.getAttribute("nonce"));c=h(s.map(I=>{if(I=Eg(I),I in Jd)return;Jd[I]=!0;const A=I.endsWith(".css"),M=A?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${I}"]${M}`))return;const T=document.createElement("link");if(T.rel=A?"stylesheet":Sg,A||(T.as="script"),T.crossOrigin="",T.href=I,w&&T.setAttribute("nonce",w),document.head.appendChild(T),A)return new Promise((q,ae)=>{T.addEventListener("load",q),T.addEventListener("error",()=>ae(new Error(`Unable to preload CSS for ${I}`)))})}))}function f(h){const v=new Event("vite:preloadError",{cancelable:!0});if(v.payload=h,window.dispatchEvent(v),!v.defaultPrevented)throw h}return c.then(h=>{for(const v of h||[])v.status==="rejected"&&f(v.reason);return n().catch(f)})};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ig=i=>i.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Bf=(...i)=>i.filter((n,s,l)=>!!n&&n.trim()!==""&&l.indexOf(n)===s).join(" ").trim();/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Tg={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cg=O.forwardRef(({color:i="currentColor",size:n=24,strokeWidth:s=2,absoluteStrokeWidth:l,className:c="",children:f,iconNode:h,...v},w)=>O.createElement("svg",{ref:w,...Tg,width:n,height:n,stroke:i,strokeWidth:l?Number(s)*24/Number(n):s,className:Bf("lucide",c),...v},[...h.map(([I,A])=>O.createElement(I,A)),...Array.isArray(f)?f:[f]]));/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ee=(i,n)=>{const s=O.forwardRef(({className:l,...c},f)=>O.createElement(Cg,{ref:f,iconNode:n,className:Bf(`lucide-${Ig(i)}`,l),...c}));return s.displayName=`${i}`,s};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xg=ee("Activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pg=ee("ArrowRight",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ng=ee("BellRing",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M22 8c0-2.3-.8-4.3-2-6",key:"5bb3ad"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}],["path",{d:"M4 2C2.8 3.7 2 5.7 2 8",key:"tap9e0"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $f=ee("Bell",[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0",key:"vwvbt9"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",key:"11g9vi"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rg=ee("BookOpen",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ag=ee("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mg=ee("CheckCheck",[["path",{d:"M18 6 7 17l-5-5",key:"116fxf"}],["path",{d:"m22 10-7.5 7.5L13 16",key:"ke71qq"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lg=ee("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dg=ee("CircuitBoard",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}],["path",{d:"M11 9h4a2 2 0 0 0 2-2V3",key:"1ve2rv"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}],["path",{d:"M7 21v-4a2 2 0 0 1 2-2h4",key:"1fwkro"}],["circle",{cx:"15",cy:"15",r:"2",key:"3i40o0"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Og=ee("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jg=ee("Command",[["path",{d:"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3",key:"11bfej"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zg=ee("CornerDownLeft",[["polyline",{points:"9 10 4 15 9 20",key:"r3jprv"}],["path",{d:"M20 4v7a4 4 0 0 1-4 4H4",key:"6o5b7l"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bg=ee("Cpu",[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2",key:"14l7u7"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1",key:"5aljv4"}],["path",{d:"M15 2v2",key:"13l42r"}],["path",{d:"M15 20v2",key:"15mkzm"}],["path",{d:"M2 15h2",key:"1gxd5l"}],["path",{d:"M2 9h2",key:"1bbxkp"}],["path",{d:"M20 15h2",key:"19e6y8"}],["path",{d:"M20 9h2",key:"19tzq7"}],["path",{d:"M9 2v2",key:"165o2o"}],["path",{d:"M9 20v2",key:"i2bqo8"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ug=ee("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xd=ee("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fg=ee("HardDrive",[["line",{x1:"22",x2:"2",y1:"12",y2:"12",key:"1y58io"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",key:"oot6mr"}],["line",{x1:"6",x2:"6.01",y1:"16",y2:"16",key:"sgf278"}],["line",{x1:"10",x2:"10.01",y1:"16",y2:"16",key:"1l4acy"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bg=ee("HeartPulse",[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",key:"c3ymky"}],["path",{d:"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",key:"1uw2ng"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $g=ee("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vg=ee("Inbox",[["polyline",{points:"22 12 16 12 14 15 10 15 8 12 2 12",key:"o97t9d"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",key:"oot6mr"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hg=ee("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wg=ee("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gg=ee("Network",[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1",key:"4q2zg0"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1",key:"8cvhb9"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1",key:"1egb70"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3",key:"1jsf9p"}],["path",{d:"M12 12V8",key:"2874zd"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kg=ee("Package",[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7",key:"yx3hmr"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qg=ee("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qg=ee("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vf=ee("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yg=ee("Rocket",[["path",{d:"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",key:"m3kijz"}],["path",{d:"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",key:"1fmvmk"}],["path",{d:"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",key:"1f8sc4"}],["path",{d:"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",key:"qeys4"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hf=ee("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wf=ee("Settings",[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",key:"1qme2f"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gf=ee("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jg=ee("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xg=ee("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zg=ee("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ey=ee("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ty=ee("UserRound",[["circle",{cx:"12",cy:"8",r:"5",key:"1hypcn"}],["path",{d:"M20 21a8 8 0 0 0-16 0",key:"rfgkzh"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ny=ee("Workflow",[["rect",{width:"8",height:"8",x:"3",y:"3",rx:"2",key:"by2w9f"}],["path",{d:"M7 11v4a2 2 0 0 0 2 2h4",key:"xkn7yn"}],["rect",{width:"8",height:"8",x:"13",y:"13",rx:"2",key:"1cgmvn"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ry=ee("Wrench",[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",key:"cbrjhi"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pl=ee("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),pi=[{id:"command",label:"Command Center",icon:p.jsx(xg,{size:17})},{id:"health",label:"Health Score",icon:p.jsx(Bg,{size:17})},{id:"digest",label:"Daily Digest",icon:p.jsx(Xd,{size:17})},{id:"processes",label:"Processes",icon:p.jsx(bg,{size:17})},{id:"startup",label:"Startup",icon:p.jsx(Yg,{size:17})},{id:"services",label:"Services",icon:p.jsx(ry,{size:17})},{id:"applications",label:"Applications",icon:p.jsx(Kg,{size:17})},{id:"storage",label:"Storage",icon:p.jsx(Fg,{size:17})},{id:"hardware",label:"Hardware",icon:p.jsx(Dg,{size:17})},{id:"network",label:"Network",icon:p.jsx(Gg,{size:17})},{id:"updates",label:"Updates",icon:p.jsx(Vf,{size:17})},{id:"security",label:"Security",icon:p.jsx(Gf,{size:17})},{id:"privacy",label:"Privacy",icon:p.jsx(Ug,{size:17})},{id:"timeline",label:"Change Timeline",icon:p.jsx($g,{size:17})},{id:"snapshots",label:"Snapshots",icon:p.jsx(Ag,{size:17})},{id:"cleaner",label:"Space Cleaner",icon:p.jsx(Zg,{size:17})},{id:"guide",label:"Guide & Support",icon:p.jsx(Rg,{size:17})},{id:"advisor",label:"Setup Advisor",icon:p.jsx(Jg,{size:17})},{id:"budgets",label:"Performance Budgets",icon:p.jsx(Ng,{size:17})},{id:"diagnostics",label:"Diagnostics",icon:p.jsx(Xd,{size:17})},{id:"automation",label:"Automation",icon:p.jsx(ny,{size:17})},{id:"account",label:"Account",icon:p.jsx(ty,{size:17})},{id:"settings",label:"Settings",icon:p.jsx(Wf,{size:17})}];function iy({active:i,onSelect:n,version:s}){return p.jsxs("aside",{className:"sidebar",children:[p.jsxs("div",{className:"brand",children:[p.jsx("div",{className:"brand-mark",children:p.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 64 64",width:"24",height:"24",role:"img","aria-label":"SysPilot mark",children:[p.jsx("defs",{children:p.jsx("path",{id:"band",d:"M32 8 L43 15 L35 29 L24 22 Z",fill:"#22C55E"})}),p.jsx("path",{d:"M32 2 L59 17 V47 L32 62 L5 47 V17 Z",fill:"#000000",stroke:"#22C55E",strokeWidth:"2"}),p.jsx("use",{href:"#band"}),p.jsx("use",{href:"#band",transform:"rotate(60 32 32)"}),p.jsx("use",{href:"#band",transform:"rotate(120 32 32)"}),p.jsx("use",{href:"#band",transform:"rotate(180 32 32)"}),p.jsx("use",{href:"#band",transform:"rotate(240 32 32)"}),p.jsx("use",{href:"#band",transform:"rotate(300 32 32)"}),p.jsx("circle",{cx:"32",cy:"32",r:"4.5",fill:"#000000"})]})}),p.jsxs("div",{children:[p.jsx("div",{className:"brand-name",children:"SysPilot"}),p.jsx("div",{className:"brand-sub",children:"System Control Center"})]})]}),p.jsxs("nav",{className:"nav","aria-label":"Modules",children:[p.jsx("div",{className:"nav-group-label",children:"Monitor"}),pi.slice(0,3).map(l=>p.jsx(il,{item:l,active:i,onSelect:n},l.id)),p.jsx("div",{className:"nav-group-label",children:"Manage"}),pi.slice(3,10).map(l=>p.jsx(il,{item:l,active:i,onSelect:n},l.id)),p.jsx("div",{className:"nav-group-label",children:"Maintain"}),pi.slice(10).map(l=>p.jsx(il,{item:l,active:i,onSelect:n},l.id))]}),p.jsxs("div",{className:"sidebar-footer",children:["Local-first · v",s," · Google sign-in"]})]})}function il({item:i,active:n,onSelect:s}){return p.jsxs("button",{className:`nav-item ${n===i.id?"active":""}`,onClick:()=>s(i.id),"aria-current":n===i.id?"page":void 0,children:[i.icon,p.jsx("span",{children:i.label})]})}function sy({title:i,system:n,settings:s,globalSearch:l,onGlobalSearch:c,onToggleTheme:f,onTogglePause:h,onToggleNotifications:v,unread:w}){var A;const I=(s==null?void 0:s.theme)==="system"?(A=window.matchMedia)!=null&&A.call(window,"(prefers-color-scheme: light)").matches?"light":"dark":(s==null?void 0:s.theme)??"dark";return p.jsxs("header",{className:"topbar",children:[p.jsx("span",{className:"topbar-title",children:i}),p.jsxs("span",{className:"status-pill",children:[p.jsx("span",{className:"dot"}),n?`${n.osName} ${n.osVersion}`:"Detecting system…"]}),p.jsx("div",{className:"topbar-spacer"}),p.jsxs("div",{className:"search-box",children:[p.jsx(Hf,{size:15}),p.jsx("input",{type:"search",placeholder:"Search…","aria-label":"Global search",value:l,onChange:M=>c(M.target.value)})]}),p.jsx("button",{className:"icon-btn",onClick:h,"aria-label":s!=null&&s.monitoringPaused?"Resume monitoring":"Pause monitoring",title:s!=null&&s.monitoringPaused?"Resume monitoring":"Pause monitoring",children:s!=null&&s.monitoringPaused?p.jsx(Qg,{size:16}):p.jsx(qg,{size:16})}),p.jsx("button",{className:"icon-btn",onClick:f,"aria-label":"Toggle theme",title:"Toggle theme",children:I==="dark"?p.jsx(Xg,{size:16}):p.jsx(Wg,{size:16})}),p.jsxs("button",{className:"icon-btn notif-bell",onClick:v,"aria-label":"Notifications",title:"Notifications",children:[p.jsx($f,{size:16}),w>0&&p.jsx("span",{className:"notif-count",children:w>9?"9+":w})]}),p.jsx("button",{className:"icon-btn","aria-label":"Settings",title:"Settings",onClick:()=>window.dispatchEvent(new CustomEvent("syspilot:navigate",{detail:"settings"})),children:p.jsx(Wf,{size:16})})]})}async function oy(i,n={},s){return window.__TAURI_INTERNALS__.invoke(i,n,s)}const he=i=>({status:"available",value:i}),Ir=i=>({status:"unavailable",reason:i}),gt=i=>new Date(Date.now()-i*6e4).toISOString(),ay={bootTime:gt(540),uptimeSeconds:9*3600+642};["system.info","metrics.live","processes.list","processes.terminate","storage.volumes","storage.scan","hardware.info","network.info","network.diagnostics","diagnostics.events","automation.tasks","settings.manage","database.backup","startup.list","startup.modify","services.list","services.control","applications.list","applications.uninstall","security.status","updates.status"].map(i=>({id:i,level:/terminate|control|uninstall|modify/.test(i)?"privileged":"readOnly",description:i.replace("."," "),requiresElevation:/terminate|control|uninstall|modify/.test(i)}));const ly=[["System",4,.4,120],["svchost.exe",1248,1.2,48e6],["explorer.exe",4210,2.8,186e6],["chrome.exe",8124,8.4,742e6],["chrome.exe",8156,3.1,412e6],["code.exe",9320,5.6,628e6],["SysPilot.exe",10444,.9,96e6],[" OneDrive.exe",3902,.2,74e6],["MsMpEng.exe",2310,1.8,212e6],["SearchHost.exe",5104,.7,132e6],["dwm.exe",1180,1.4,158e6],["powershell.exe",11220,.1,42e6],["node.exe",12460,2.2,198e6],["Steam.exe",7788,.3,118e6],["Discord.exe",6634,1.1,304e6],["spoolsv.exe",2680,0,18e6],["fontdrvhost.exe",902,.1,9e6],["audiodg.exe",4320,.2,34e6],["taskhostw.exe",4520,.1,26e6],["RuntimeBroker.exe",6002,0,22e6],["ApplicationFrameHost.exe",7120,.1,32e6],["TextInputHost.exe",7240,.2,44e6],["SecurityHealthService.exe",2800,0,16e6],["winget.exe",13400,.4,52e6],["git.exe",13820,.1,28e6],["cmd.exe",14010,0,8e6]];ly.map(([i,n,s,l],c)=>({pid:n,parentPid:c<2?Ir("Parent not reported"):he(4+c%5*100),name:String(i).trim(),executablePath:c===0?Ir("Protected process"):he(`C:\\Program Files\\${i}`.replace("C:\\\\Program Files\\\\","C:\\Program Files\\")),owner:he(c<3||c%4===0?"SYSTEM":"nova\\shiva"),cpuUsagePercent:s,memoryBytes:l,status:"running",isSystemCritical:c<2,canTerminate:c>=2}));[["WinDefend","Microsoft Defender Antivirus Service","running","Automatic",!0],["MpsSvc","Windows Defender Firewall","running","Automatic",!0],["BITS","Background Intelligent Transfer Service","running","Manual",!1],["wuauserv","Windows Update","running","Manual (Trigger Start)",!0],["Dnscache","DNS Client","running","Automatic",!0],["Dhcp","DHCP Client","running","Automatic",!0],["EventLog","Windows Event Log","running","Automatic",!0],["Spooler","Print Spooler","stopped","Automatic",!1],["WSearch","Windows Search","running","Automatic (Delayed)",!1],["SysMain","SysMain","running","Automatic",!1],["Schedule","Task Scheduler","running","Automatic",!0],["Themes","Themes","running","Automatic",!1],["Fax","Fax","stopped","Disabled",!1],["TrkWks","Distributed Link Tracking Client","running","Automatic",!1],["CDPUserSvc","Connected Devices Platform User Service","running","Automatic",!1]].map(([i,n,s,l,c])=>({name:String(i),displayName:String(n),description:he(`${n} — provides system functionality for Windows.`),status:String(s),startType:String(l),dependencies:he(i==="wuauserv"?["RpcSs","BITS"]:[]),isSystemCritical:!!c,canControl:!c}));[["Microsoft Visual Studio Code","1.96.2","Microsoft Corporation","winget","update-available"],["Google Chrome","131.0.6778.205","Google LLC","winget","up-to-date"],["Node.js","24.20.0","OpenJS Foundation","winget","up-to-date"],["Microsoft 365","16.0.18329","Microsoft Corporation","Registry","up-to-date"],["7-Zip 24.09","24.09","Igor Pavlov","Registry","up-to-date"],["Git","2.55.0","Git SCM","winget","update-available"],["Steam","2025.12","Valve Corporation","Registry","unknown"],["Discord","1.0.9190","Discord Inc.","winget","up-to-date"],["Spotify","1.2.62","Spotify AB","winget","up-to-date"],["NVIDIA GeForce Experience","3.27.0.112","NVIDIA Corporation","Registry","unknown"],["Adobe Acrobat DC","25.001.20521","Adobe Inc.","Registry","update-available"],["Rustup","1.29.3","Rust Foundation","winget","up-to-date"],["Visual Studio Build Tools 2022","17.14.45","Microsoft Corporation","winget","up-to-date"],["VLC media player","3.0.21","VideoLAN","winget","up-to-date"],["Notepad++","8.8.1","Don Ho","Registry","up-to-date"]].map(([i,n,s,l,c],f)=>({id:`${l==="winget"?"winget":"reg"}:pkg-${f}`,name:String(i),version:he(String(n)),publisher:he(String(s)),installLocation:he(`C:\\Program Files\\${i}`),installDate:he(gt(1440*(f+3))),source:String(l),packageIdentifier:he(`Vendor.Package${f}`),updateStatus:String(c),canUninstall:!0}));he("Security and quality improvements."),he(gt(4320)),he("Reliability improvements."),he(gt(14400)),he("Addresses a vulnerability in the C++ runtime."),Ir("Not installed"),he("Improves the servicing stack."),Ir("Not installed"),he(gt(18));Array.from({length:22},(i,n)=>({id:`evt-${n}`,timestamp:gt(n*47+3),source:["Application Error","Windows Update Assistant","SysPilot","Service Control Manager","Disk","Defender"][n%6],level:["error","warning","info","error","info","critical"][n%6],message:["Faulting application chrome.exe, version 131.0.6778.205, fault module ntdll.dll.","Update installation completed successfully. Restart required.","Terminate request for PID 8124: ok: Graceful termination requested.","The Print Spooler service entered the stopped state.","A disk read error was encountered on \\Device\\HarddiskVolume2.","Real-time protection detected and blocked a potentially unwanted application."][n%6],category:["application-event-log","updates","process","service","hardware","security"][n%6]}));he(gt(540)),he("Report generated"),he(gt(1440*5)),he("128 files reviewed"),Ir("Never run"),Ir("No result"),he(gt(180)),he("2 updates pending");Array.from({length:12},(i,n)=>({id:`audit-${n}`,timestamp:gt(n*83+12),operation:["process.terminate","service.control","startup.modify","task.run"][n%4],arguments:['{"pid":8124,"force":false}','{"name":"Spooler","action":"stop"}','{"id":"cim:Run:Steam","enabled":false}','{"id":"report-daily"}'][n%4],result:"ok: Operation completed",elevationUsed:n%3===0,success:n!==3}));gt(1440*3),gt(1440*30);function uy(i){const n=Date.now()-(60-i)*2e3,s=Math.sin(i/4.5);return{timestamp:new Date(n).toISOString(),cpuUsagePercent:Math.round((24+s*12+Math.sin(i/1.7)*5)*10)/10,perCoreUsagePercent:Array.from({length:8},(l,c)=>Math.max(0,Math.round((18+Math.sin((i+c)/4)*14)*10)/10)),memoryUsedBytes:Math.round((28+s*2)*1024**3),memoryAvailableBytes:Math.round((36-s*2)*1024**3),totalMemoryBytes:64*1024**3,swapUsedBytes:he(1.2*1024**3),diskReadBytesPerSec:he(Math.max(0,Math.round((6+Math.sin(i/3)*5)*1024**2))),diskWriteBytesPerSec:he(Math.max(0,Math.round((3+Math.cos(i/4)*3)*1024**2))),networkReceiveBytesPerSec:Math.round(Math.max(0,(180+Math.sin(i/5)*150)*1024)),networkTransmitBytesPerSec:Math.round(Math.max(0,(28+Math.cos(i/6)*22)*1024)),uptimeSeconds:ay.uptimeSeconds+i*2}}Array.from({length:60},(i,n)=>uy(n));async function B(i,n){return oy(i,n)}const mt={getSystemInformation:()=>B("get_system_information"),getCapabilities:()=>B("get_capabilities"),getMetrics:()=>B("get_performance_metrics"),getMetricHistory:i=>B("get_metric_history",{limit:i}),getProcesses:(i,n,s)=>B("get_processes",{page:i,pageSize:n,search:s}),terminateProcess:(i,n)=>B("terminate_process",{pid:i,force:n}),getStartupEntries:()=>B("get_startup_entries"),setStartupEnabled:(i,n)=>B("set_startup_enabled",{id:i,enabled:n}),restoreStartupEntry:i=>B("restore_startup_entry",{id:i}),getServices:()=>B("get_services"),getServiceRollback:i=>B("get_service_rollback",{name:i}),controlService:(i,n)=>B("control_service",{name:i,action:n}),getInstalledApplications:()=>B("get_installed_applications"),uninstallApplication:i=>B("uninstall_application",{id:i}),getStorageVolumes:()=>B("get_storage_volumes"),startStorageScan:(i,n)=>B("start_storage_scan",{path:i,options:n}),getStorageScanResult:i=>B("get_storage_scan_result",{jobId:i}),cancelStorageScan:i=>B("cancel_storage_scan",{jobId:i}),recycleDuplicates:i=>B("recycle_duplicates",{paths:i}),getJunkFiles:()=>B("get_junk_files"),cleanupJunkFiles:i=>B("cleanup_junk_files",{paths:i}),getCleanupRecommendations:()=>B("get_cleanup_recommendations"),getHardwareInformation:()=>B("get_hardware_information"),getNetworkInformation:()=>B("get_network_information"),pingHost:(i,n)=>B("ping_host",{host:i,count:n}),measureBandwidth:()=>B("measure_bandwidth"),getUpdateStatus:()=>B("get_update_status"),openNativeUpdateSettings:()=>B("open_native_update_settings"),getSecurityOverview:()=>B("get_security_overview"),getDiagnosticEvents:(i,n)=>B("get_diagnostic_events",{level:i,limit:n}),exportDiagnosticReport:i=>B("export_diagnostic_report",{path:i}),getAutomationTasks:()=>B("get_automation_tasks"),setTaskEnabled:(i,n)=>B("set_task_enabled",{id:i,enabled:n}),runTask:i=>B("run_task",{id:i}),getTaskHistory:i=>B("get_task_history",{limit:i}),getSettings:()=>B("get_settings"),updateSettings:i=>B("update_settings",{settings:i}),resetSettings:()=>B("reset_settings"),exportFriendlyReport:i=>B("export_friendly_report",{path:i}),getSnapshots:()=>B("get_snapshots"),createSnapshot:i=>B("create_snapshot",{name:i}),restoreSnapshot:i=>B("restore_snapshot",{id:i}),deleteSnapshot:i=>B("delete_snapshot",{id:i}),exportHtmlReport:i=>B("export_html_report",{path:i}),exportMetricsCsv:i=>B("export_metrics_csv",{path:i}),getNotifications:i=>B("get_notifications",{limit:i}),markNotificationRead:i=>B("mark_notification_read",{id:i}),clearNotifications:()=>B("clear_notifications"),refreshNotifications:()=>B("refresh_notifications"),verifyGoogleToken:i=>B("verify_google_token",{token:i}),getGoogleProfile:()=>B("get_google_profile"),signOutGoogle:()=>B("sign_out_google"),getPrivacyControls:()=>B("get_privacy_controls"),setPrivacyControl:(i,n)=>B("set_privacy_control",{id:i,enabled:n}),restorePrivacyControl:i=>B("restore_privacy_control",{id:i}),getAuditLog:i=>B("get_audit_log",{limit:i}),exportData:i=>B("export_data",{path:i}),backupDatabase:i=>B("backup_database",{path:i}),restoreDatabase:i=>B("restore_database",{path:i})};function q_({title:i,actions:n,children:s,className:l=""}){return p.jsxs("section",{className:`card ${l}`,children:[i&&p.jsxs("div",{className:"card-header",children:[p.jsx("h3",{className:"card-title",children:i}),n]}),s]})}function Q_({label:i,value:n,sub:s,percent:l,tone:c="accent",title:f}){return p.jsxs("div",{className:"card",title:f,children:[p.jsx("div",{className:"kpi-label",children:i}),p.jsx("div",{className:"kpi-value",children:n}),s&&p.jsx("div",{className:"kpi-sub",children:s}),l!==void 0&&p.jsx("div",{className:"bar-track",children:p.jsx("div",{className:`bar-fill ${c==="accent"?"":c}`,style:{width:`${Math.min(100,Math.max(0,l))}%`}})})]})}function Y_({state:i,render:n,fallback:s="—"}){return i?i.status==="available"?p.jsx(p.Fragment,{children:n?n(i.value):String(i.value)}):p.jsx("span",{className:"unsupported",title:i.reason,children:i.status==="unsupported"?"Unsupported":"Unavailable"}):p.jsx("span",{className:"unsupported",children:s})}function cy({tone:i,children:n}){return p.jsx("span",{className:`badge ${i}`,children:n})}function dy({message:i,hint:n}){return p.jsxs("div",{className:"empty",role:"status",children:[p.jsx(Vg,{size:28,strokeWidth:1.5}),p.jsx("div",{children:i}),n&&p.jsx("div",{className:"kpi-sub",children:n})]})}function fy({message:i,onRetry:n}){return p.jsxs("div",{className:"error-state",role:"alert",children:[p.jsx(ey,{size:28,strokeWidth:1.5}),p.jsx("div",{children:i}),n&&p.jsx("button",{className:"btn sm",onClick:n,children:"Retry"})]})}function yl({label:i="Loading…"}){return p.jsxs("div",{className:"empty",role:"status",children:[p.jsx("div",{className:"spinner"}),p.jsx("div",{children:i})]})}function J_({value:i,label:n}){return p.jsxs("div",{children:[n&&p.jsxs("div",{className:"progress-label",children:[p.jsx("span",{children:n}),p.jsxs("span",{children:[Math.round(i),"%"]})]}),p.jsx("div",{className:"bar-track",children:p.jsx("div",{className:"bar-fill",style:{width:`${Math.min(100,Math.max(0,i))}%`}})})]})}function X_({value:i,onChange:n,options:s,label:l,className:c=""}){return p.jsxs("span",{className:`select-wrap ${c}`,children:[p.jsx("select",{"aria-label":l,value:i,onChange:f=>n(f.target.value),children:s.map(f=>p.jsx("option",{value:f.value,children:f.label},f.value))}),p.jsx(Lg,{size:13,"aria-hidden":"true"})]})}function Z_({checked:i,onChange:n,label:s}){return p.jsxs("label",{className:"checkbox-label",children:[p.jsx("input",{className:"app-check",type:"checkbox",checked:i,onChange:l=>n(l.target.checked)}),p.jsx("span",{children:s})]})}function ek({checked:i,onChange:n,label:s}){return p.jsxs("label",{className:"switch","aria-label":s,children:[p.jsx("input",{type:"checkbox",checked:i,onChange:l=>n(l.target.checked)}),p.jsx("span",{className:"slider"})]})}function tk({title:i,children:n,confirmLabel:s="Confirm",danger:l,onConfirm:c,onClose:f,busy:h}){return p.jsx("div",{className:"dialog-backdrop",onMouseDown:v=>{v.target===v.currentTarget&&f()},children:p.jsxs("div",{className:"dialog",role:"dialog","aria-modal":"true","aria-label":i,children:[p.jsxs("div",{className:"card-header",children:[p.jsx("h2",{children:i}),p.jsx("button",{className:"icon-btn",onClick:f,"aria-label":"Close",children:p.jsx(Pl,{size:16})})]}),n,p.jsxs("div",{className:"dialog-actions",children:[p.jsx("button",{className:"btn",onClick:f,disabled:h,children:"Cancel"}),p.jsx("button",{className:`btn ${l?"danger":"primary"}`,onClick:c,disabled:h,children:h?"Working…":s})]})]})})}function nk({page:i,pageSize:n,total:s,onChange:l}){const c=Math.max(1,Math.ceil(s/n));return p.jsxs("div",{className:"pagination",children:[p.jsxs("span",{children:[(i-1)*n+1,"–",Math.min(i*n,s)," of ",s]}),p.jsx("button",{className:"btn sm",disabled:i<=1,onClick:()=>l(i-1),children:"Prev"}),p.jsxs("span",{children:["Page ",i," / ",c]}),p.jsx("button",{className:"btn sm",disabled:i>=c,onClick:()=>l(i+1),children:"Next"})]})}function hy(i,n=1){if(!Number.isFinite(i)||i<0)return"—";if(i===0)return"0 B";const s=1024,l=["B","KB","MB","GB","TB","PB"],c=Math.min(l.length-1,Math.floor(Math.log(i)/Math.log(s)));return`${(i/Math.pow(s,c)).toFixed(c===0?0:n)} ${l[c]}`}function rk(i){return`${hy(i)}/s`}function ik(i){const n=Math.floor(i/86400),s=Math.floor(i%86400/3600),l=Math.floor(i%3600/60),c=Math.floor(i%60);return[n&&`${n}d`,`${s}h`,`${l}m`,`${c}s`].filter(Boolean).join(" ")}const py=()=>{};var Zd={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Kf=function(i){const n=[];let s=0;for(let l=0;l<i.length;l++){let c=i.charCodeAt(l);c<128?n[s++]=c:c<2048?(n[s++]=c>>6|192,n[s++]=c&63|128):(c&64512)===55296&&l+1<i.length&&(i.charCodeAt(l+1)&64512)===56320?(c=65536+((c&1023)<<10)+(i.charCodeAt(++l)&1023),n[s++]=c>>18|240,n[s++]=c>>12&63|128,n[s++]=c>>6&63|128,n[s++]=c&63|128):(n[s++]=c>>12|224,n[s++]=c>>6&63|128,n[s++]=c&63|128)}return n},my=function(i){const n=[];let s=0,l=0;for(;s<i.length;){const c=i[s++];if(c<128)n[l++]=String.fromCharCode(c);else if(c>191&&c<224){const f=i[s++];n[l++]=String.fromCharCode((c&31)<<6|f&63)}else if(c>239&&c<365){const f=i[s++],h=i[s++],v=i[s++],w=((c&7)<<18|(f&63)<<12|(h&63)<<6|v&63)-65536;n[l++]=String.fromCharCode(55296+(w>>10)),n[l++]=String.fromCharCode(56320+(w&1023))}else{const f=i[s++],h=i[s++];n[l++]=String.fromCharCode((c&15)<<12|(f&63)<<6|h&63)}}return n.join("")},qf={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(i,n){if(!Array.isArray(i))throw Error("encodeByteArray takes an array as a parameter");this.init_();const s=n?this.byteToCharMapWebSafe_:this.byteToCharMap_,l=[];for(let c=0;c<i.length;c+=3){const f=i[c],h=c+1<i.length,v=h?i[c+1]:0,w=c+2<i.length,I=w?i[c+2]:0,A=f>>2,M=(f&3)<<4|v>>4;let T=(v&15)<<2|I>>6,q=I&63;w||(q=64,h||(T=64)),l.push(s[A],s[M],s[T],s[q])}return l.join("")},encodeString(i,n){return this.HAS_NATIVE_SUPPORT&&!n?btoa(i):this.encodeByteArray(Kf(i),n)},decodeString(i,n){return this.HAS_NATIVE_SUPPORT&&!n?atob(i):my(this.decodeStringToByteArray(i,n))},decodeStringToByteArray(i,n){this.init_();const s=n?this.charToByteMapWebSafe_:this.charToByteMap_,l=[];for(let c=0;c<i.length;){const f=s[i.charAt(c++)],v=c<i.length?s[i.charAt(c)]:0;++c;const I=c<i.length?s[i.charAt(c)]:64;++c;const M=c<i.length?s[i.charAt(c)]:64;if(++c,f==null||v==null||I==null||M==null)throw new gy;const T=f<<2|v>>4;if(l.push(T),I!==64){const q=v<<4&240|I>>2;if(l.push(q),M!==64){const ae=I<<6&192|M;l.push(ae)}}}return l},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let i=0;i<this.ENCODED_VALS.length;i++)this.byteToCharMap_[i]=this.ENCODED_VALS.charAt(i),this.charToByteMap_[this.byteToCharMap_[i]]=i,this.byteToCharMapWebSafe_[i]=this.ENCODED_VALS_WEBSAFE.charAt(i),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[i]]=i,i>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(i)]=i,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(i)]=i)}}};class gy extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const yy=function(i){const n=Kf(i);return qf.encodeByteArray(n,!0)},Qf=function(i){return yy(i).replace(/\./g,"")},Yf=function(i){try{return qf.decodeString(i,!0)}catch(n){console.error("base64Decode failed: ",n)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vy(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wy=()=>vy().__FIREBASE_DEFAULTS__,_y=()=>{if(typeof process>"u"||typeof Zd>"u")return;const i=Zd.__FIREBASE_DEFAULTS__;if(i)return JSON.parse(i)},ky=()=>{if(typeof document>"u")return;let i;try{i=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const n=i&&Yf(i[1]);return n&&JSON.parse(n)},Nl=()=>{try{return py()||wy()||_y()||ky()}catch(i){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${i}`);return}},Sy=i=>{var n,s;return(s=(n=Nl())==null?void 0:n.emulatorHosts)==null?void 0:s[i]},Jf=()=>{var i;return(i=Nl())==null?void 0:i.config},Xf=i=>{var n;return(n=Nl())==null?void 0:n[`_${i}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ey{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((n,s)=>{this.resolve=n,this.reject=s})}wrapCallback(n){return(s,l)=>{s?this.reject(s):this.resolve(l),typeof n=="function"&&(this.promise.catch(()=>{}),n.length===1?n(s):n(s,l))}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function He(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Iy(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(He())}function Ty(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Zf(){const i=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof i=="object"&&i.id!==void 0}function Cy(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function xy(){const i=He();return i.indexOf("MSIE ")>=0||i.indexOf("Trident/")>=0}function eh(){try{return typeof indexedDB=="object"}catch{return!1}}function th(){return new Promise((i,n)=>{try{let s=!0;const l="validate-browser-context-for-indexeddb-analytics-module",c=self.indexedDB.open(l);c.onsuccess=()=>{c.result.close(),s||self.indexedDB.deleteDatabase(l),i(!0)},c.onupgradeneeded=()=>{s=!1},c.onerror=()=>{var f;n(((f=c.error)==null?void 0:f.message)||"")}}catch(s){n(s)}})}function Py(){return!(typeof navigator>"u"||!navigator.cookieEnabled)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ny="FirebaseError";class Bt extends Error{constructor(n,s,l){super(s),this.code=n,this.customData=l,this.name=Ny,Object.setPrototypeOf(this,Bt.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Qn.prototype.create)}}class Qn{constructor(n,s,l){this.service=n,this.serviceName=s,this.errors=l}create(n,...s){const l=s[0]||{},c=`${this.service}/${n}`,f=this.errors[n],h=f?Ry(f,l):"Error",v=`${this.serviceName}: ${h} (${c}).`;return new Bt(c,v,l)}}function Ry(i,n){try{let s=0,l="";for(;s<i.length;){const c=i.indexOf("{$",s);if(c===-1){l+=i.substring(s);break}const f=i.indexOf("}",c+2);if(f===-1){l+=i.substring(s);break}const h=i.substring(c+2,f),v=n[h];l+=i.substring(s,c)+(v!=null?String(v):`<${h}?>`),s=f+1}return l}catch{return i}}function Ay(i){for(const n in i)if(Object.prototype.hasOwnProperty.call(i,n))return!1;return!0}function Wn(i,n){if(i===n)return!0;const s=Object.keys(i),l=Object.keys(n);for(const c of s){if(!l.includes(c))return!1;const f=i[c],h=n[c];if(ef(f)&&ef(h)){if(!Wn(f,h))return!1}else if(f!==h)return!1}for(const c of l)if(!s.includes(c))return!1;return!0}function ef(i){return i!==null&&typeof i=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _i(i){const n=[];for(const[s,l]of Object.entries(i))Array.isArray(l)?l.forEach(c=>{n.push(encodeURIComponent(s)+"="+encodeURIComponent(c))}):n.push(encodeURIComponent(s)+"="+encodeURIComponent(l));return n.length?"&"+n.join("&"):""}function My(i,n){const s=new Ly(i,n);return s.subscribe.bind(s)}class Ly{constructor(n,s){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=s,this.task.then(()=>{n(this)}).catch(l=>{this.error(l)})}next(n){this.forEachObserver(s=>{s.next(n)})}error(n){this.forEachObserver(s=>{s.error(n)}),this.close(n)}complete(){this.forEachObserver(n=>{n.complete()}),this.close()}subscribe(n,s,l){let c;if(n===void 0&&s===void 0&&l===void 0)throw new Error("Missing Observer.");Dy(n,["next","error","complete"])?c=n:c={next:n,error:s,complete:l},c.next===void 0&&(c.next=sl),c.error===void 0&&(c.error=sl),c.complete===void 0&&(c.complete=sl);const f=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?c.error(this.finalError):c.complete()}catch{}}),this.observers.push(c),f}unsubscribeOne(n){this.observers===void 0||this.observers[n]===void 0||(delete this.observers[n],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(n){if(!this.finalized)for(let s=0;s<this.observers.length;s++)this.sendOne(s,n)}sendOne(n,s){this.task.then(()=>{if(this.observers!==void 0&&this.observers[n]!==void 0)try{s(this.observers[n])}catch(l){typeof console<"u"&&console.error&&console.error(l)}})}close(n){this.finalized||(this.finalized=!0,n!==void 0&&(this.finalError=n),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Dy(i,n){if(typeof i!="object"||i===null)return!1;for(const s of n)if(s in i&&typeof i[s]=="function")return!0;return!1}function sl(){}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Oy=1e3,jy=2,zy=14400*1e3,by=.5;function tf(i,n=Oy,s=jy){const l=n*Math.pow(s,i),c=Math.round(by*l*(Math.random()-.5)*2);return Math.min(zy,l+c)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vt(i){return i&&i._delegate?i._delegate:i}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Rl(i){try{return(i.startsWith("http://")||i.startsWith("https://")?new URL(i).hostname:i).endsWith(".cloudworkstations.dev")}catch{return!1}}async function Uy(i){return(await fetch(i,{credentials:"include"})).ok}class bt{constructor(n,s,l){this.name=n,this.instanceFactory=s,this.type=l,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(n){return this.instantiationMode=n,this}setMultipleInstances(n){return this.multipleInstances=n,this}setServiceProps(n){return this.serviceProps=n,this}setInstanceCreatedCallback(n){return this.onInstanceCreated=n,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Fn="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fy{constructor(n,s){this.name=n,this.container=s,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(n){const s=this.normalizeInstanceIdentifier(n);if(!this.instancesDeferred.has(s)){const l=new Ey;if(this.instancesDeferred.set(s,l),this.isInitialized(s)||this.shouldAutoInitialize())try{const c=this.getOrInitializeService({instanceIdentifier:s});c&&l.resolve(c)}catch{}}return this.instancesDeferred.get(s).promise}getImmediate(n){const s=this.normalizeInstanceIdentifier(n==null?void 0:n.identifier),l=(n==null?void 0:n.optional)??!1;if(this.isInitialized(s)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:s})}catch(c){if(l)return null;throw c}else{if(l)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(n){if(n.name!==this.name)throw Error(`Mismatching Component ${n.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=n,!!this.shouldAutoInitialize()){if($y(n))try{this.getOrInitializeService({instanceIdentifier:Fn})}catch{}for(const[s,l]of this.instancesDeferred.entries()){const c=this.normalizeInstanceIdentifier(s);try{const f=this.getOrInitializeService({instanceIdentifier:c});l.resolve(f)}catch{}}}}clearInstance(n=Fn){this.instancesDeferred.delete(n),this.instancesOptions.delete(n),this.instances.delete(n)}async delete(){const n=Array.from(this.instances.values());await Promise.all([...n.filter(s=>"INTERNAL"in s).map(s=>s.INTERNAL.delete()),...n.filter(s=>"_delete"in s).map(s=>s._delete())])}isComponentSet(){return this.component!=null}isInitialized(n=Fn){return this.instances.has(n)}getOptions(n=Fn){return this.instancesOptions.get(n)||{}}initialize(n={}){const{options:s={}}=n,l=this.normalizeInstanceIdentifier(n.instanceIdentifier);if(this.isInitialized(l))throw Error(`${this.name}(${l}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const c=this.getOrInitializeService({instanceIdentifier:l,options:s});for(const[f,h]of this.instancesDeferred.entries()){const v=this.normalizeInstanceIdentifier(f);l===v&&h.resolve(c)}return c}onInit(n,s){const l=this.normalizeInstanceIdentifier(s),c=this.onInitCallbacks.get(l)??new Set;c.add(n),this.onInitCallbacks.set(l,c);const f=this.instances.get(l);return f&&n(f,l),()=>{c.delete(n)}}invokeOnInitCallbacks(n,s){const l=this.onInitCallbacks.get(s);if(l)for(const c of l)try{c(n,s)}catch{}}getOrInitializeService({instanceIdentifier:n,options:s={}}){let l=this.instances.get(n);if(!l&&this.component&&(l=this.component.instanceFactory(this.container,{instanceIdentifier:By(n),options:s}),this.instances.set(n,l),this.instancesOptions.set(n,s),this.invokeOnInitCallbacks(l,n),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,n,l)}catch{}return l||null}normalizeInstanceIdentifier(n=Fn){return this.component?this.component.multipleInstances?n:Fn:n}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function By(i){return i===Fn?void 0:i}function $y(i){return i.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vy{constructor(n){this.name=n,this.providers=new Map}addComponent(n){const s=this.getProvider(n.name);if(s.isComponentSet())throw new Error(`Component ${n.name} has already been registered with ${this.name}`);s.setComponent(n)}addOrOverwriteComponent(n){this.getProvider(n.name).isComponentSet()&&this.providers.delete(n.name),this.addComponent(n)}getProvider(n){if(this.providers.has(n))return this.providers.get(n);const s=new Fy(n,this);return this.providers.set(n,s),s}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ce;(function(i){i[i.DEBUG=0]="DEBUG",i[i.VERBOSE=1]="VERBOSE",i[i.INFO=2]="INFO",i[i.WARN=3]="WARN",i[i.ERROR=4]="ERROR",i[i.SILENT=5]="SILENT"})(ce||(ce={}));const Hy={debug:ce.DEBUG,verbose:ce.VERBOSE,info:ce.INFO,warn:ce.WARN,error:ce.ERROR,silent:ce.SILENT},Wy=ce.INFO,Gy={[ce.DEBUG]:"log",[ce.VERBOSE]:"log",[ce.INFO]:"info",[ce.WARN]:"warn",[ce.ERROR]:"error"},Ky=(i,n,...s)=>{if(n<i.logLevel)return;const l=new Date().toISOString(),c=Gy[n];if(c)console[c](`[${l}]  ${i.name}:`,...s);else throw new Error(`Attempted to log a message with an invalid logType (value: ${n})`)};class Al{constructor(n){this.name=n,this._logLevel=Wy,this._logHandler=Ky,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(n){if(!(n in ce))throw new TypeError(`Invalid value "${n}" assigned to \`logLevel\``);this._logLevel=n}setLogLevel(n){this._logLevel=typeof n=="string"?Hy[n]:n}get logHandler(){return this._logHandler}set logHandler(n){if(typeof n!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=n}get userLogHandler(){return this._userLogHandler}set userLogHandler(n){this._userLogHandler=n}debug(...n){this._userLogHandler&&this._userLogHandler(this,ce.DEBUG,...n),this._logHandler(this,ce.DEBUG,...n)}log(...n){this._userLogHandler&&this._userLogHandler(this,ce.VERBOSE,...n),this._logHandler(this,ce.VERBOSE,...n)}info(...n){this._userLogHandler&&this._userLogHandler(this,ce.INFO,...n),this._logHandler(this,ce.INFO,...n)}warn(...n){this._userLogHandler&&this._userLogHandler(this,ce.WARN,...n),this._logHandler(this,ce.WARN,...n)}error(...n){this._userLogHandler&&this._userLogHandler(this,ce.ERROR,...n),this._logHandler(this,ce.ERROR,...n)}}const qy=(i,n)=>n.some(s=>i instanceof s);let nf,rf;function Qy(){return nf||(nf=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Yy(){return rf||(rf=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const nh=new WeakMap,vl=new WeakMap,rh=new WeakMap,ol=new WeakMap,Ml=new WeakMap;function Jy(i){const n=new Promise((s,l)=>{const c=()=>{i.removeEventListener("success",f),i.removeEventListener("error",h)},f=()=>{s(Cn(i.result)),c()},h=()=>{l(i.error),c()};i.addEventListener("success",f),i.addEventListener("error",h)});return n.then(s=>{s instanceof IDBCursor&&nh.set(s,i)}).catch(()=>{}),Ml.set(n,i),n}function Xy(i){if(vl.has(i))return;const n=new Promise((s,l)=>{const c=()=>{i.removeEventListener("complete",f),i.removeEventListener("error",h),i.removeEventListener("abort",h)},f=()=>{s(),c()},h=()=>{l(i.error||new DOMException("AbortError","AbortError")),c()};i.addEventListener("complete",f),i.addEventListener("error",h),i.addEventListener("abort",h)});vl.set(i,n)}let wl={get(i,n,s){if(i instanceof IDBTransaction){if(n==="done")return vl.get(i);if(n==="objectStoreNames")return i.objectStoreNames||rh.get(i);if(n==="store")return s.objectStoreNames[1]?void 0:s.objectStore(s.objectStoreNames[0])}return Cn(i[n])},set(i,n,s){return i[n]=s,!0},has(i,n){return i instanceof IDBTransaction&&(n==="done"||n==="store")?!0:n in i}};function Zy(i){wl=i(wl)}function ev(i){return i===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(n,...s){const l=i.call(al(this),n,...s);return rh.set(l,n.sort?n.sort():[n]),Cn(l)}:Yy().includes(i)?function(...n){return i.apply(al(this),n),Cn(nh.get(this))}:function(...n){return Cn(i.apply(al(this),n))}}function tv(i){return typeof i=="function"?ev(i):(i instanceof IDBTransaction&&Xy(i),qy(i,Qy())?new Proxy(i,wl):i)}function Cn(i){if(i instanceof IDBRequest)return Jy(i);if(ol.has(i))return ol.get(i);const n=tv(i);return n!==i&&(ol.set(i,n),Ml.set(n,i)),n}const al=i=>Ml.get(i);function ih(i,n,{blocked:s,upgrade:l,blocking:c,terminated:f}={}){const h=indexedDB.open(i,n),v=Cn(h);return l&&h.addEventListener("upgradeneeded",w=>{l(Cn(h.result),w.oldVersion,w.newVersion,Cn(h.transaction),w)}),s&&h.addEventListener("blocked",w=>s(w.oldVersion,w.newVersion,w)),v.then(w=>{f&&w.addEventListener("close",()=>f()),c&&w.addEventListener("versionchange",I=>c(I.oldVersion,I.newVersion,I))}).catch(()=>{}),v}const nv=["get","getKey","getAll","getAllKeys","count"],rv=["put","add","delete","clear"],ll=new Map;function sf(i,n){if(!(i instanceof IDBDatabase&&!(n in i)&&typeof n=="string"))return;if(ll.get(n))return ll.get(n);const s=n.replace(/FromIndex$/,""),l=n!==s,c=rv.includes(s);if(!(s in(l?IDBIndex:IDBObjectStore).prototype)||!(c||nv.includes(s)))return;const f=async function(h,...v){const w=this.transaction(h,c?"readwrite":"readonly");let I=w.store;return l&&(I=I.index(v.shift())),(await Promise.all([I[s](...v),c&&w.done]))[0]};return ll.set(n,f),f}Zy(i=>({...i,get:(n,s,l)=>sf(n,s)||i.get(n,s,l),has:(n,s)=>!!sf(n,s)||i.has(n,s)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class iv{constructor(n){this.container=n}getPlatformInfoString(){return this.container.getProviders().map(s=>{if(sv(s)){const l=s.getImmediate();return`${l.library}/${l.version}`}else return null}).filter(s=>s).join(" ")}}function sv(i){const n=i.getComponent();return(n==null?void 0:n.type)==="VERSION"}const _l="@firebase/app",of="0.16.7";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ut=new Al("@firebase/app"),ov="@firebase/app-compat",av="@firebase/analytics-compat",lv="@firebase/analytics",uv="@firebase/app-check-compat",cv="@firebase/app-check",dv="@firebase/auth",fv="@firebase/auth-compat",hv="@firebase/crashlytics",pv="@firebase/database",mv="@firebase/data-connect",gv="@firebase/database-compat",yv="@firebase/functions",vv="@firebase/functions-compat",wv="@firebase/installations",_v="@firebase/installations-compat",kv="@firebase/messaging",Sv="@firebase/messaging-compat",Ev="@firebase/performance",Iv="@firebase/performance-compat",Tv="@firebase/remote-config",Cv="@firebase/remote-config-compat",xv="@firebase/storage",Pv="@firebase/storage-compat",Nv="@firebase/firestore",Rv="@firebase/ai",Av="@firebase/firestore-compat",Mv="firebase",Lv="13.4.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const kl="[DEFAULT]",Dv={[_l]:"fire-core",[ov]:"fire-core-compat",[lv]:"fire-analytics",[av]:"fire-analytics-compat",[cv]:"fire-app-check",[uv]:"fire-app-check-compat",[dv]:"fire-auth",[fv]:"fire-auth-compat",[hv]:"fire-cls",[pv]:"fire-rtdb",[mv]:"fire-data-connect",[gv]:"fire-rtdb-compat",[yv]:"fire-fn",[vv]:"fire-fn-compat",[wv]:"fire-iid",[_v]:"fire-iid-compat",[kv]:"fire-fcm",[Sv]:"fire-fcm-compat",[Ev]:"fire-perf",[Iv]:"fire-perf-compat",[Tv]:"fire-rc",[Cv]:"fire-rc-compat",[xv]:"fire-gcs",[Pv]:"fire-gcs-compat",[Nv]:"fire-fst",[Av]:"fire-fst-compat",[Rv]:"fire-vertex","fire-js":"fire-js",[Mv]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Vs=new Map,Ov=new Map,Sl=new Map;function af(i,n){try{i.container.addComponent(n)}catch(s){Ut.debug(`Component ${n.name} failed to register with FirebaseApp ${i.name}`,s)}}function en(i){const n=i.name;if(Sl.has(n))return Ut.debug(`There were multiple attempts to register component ${n}.`),!1;Sl.set(n,i);for(const s of Vs.values())af(s,i);for(const s of Ov.values())af(s,i);return!0}function Cr(i,n){const s=i.container.getProvider("heartbeat").getImmediate({optional:!0});return s&&s.triggerHeartbeat(),i.container.getProvider(n)}function Ot(i){return i==null?!1:i.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const jv={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Jt=new Qn("app","Firebase",jv);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class zv{constructor(n,s,l){this._isDeleted=!1,this._options={...n},this._config={...s},this._name=s.name,this._automaticDataCollectionEnabled=s.automaticDataCollectionEnabled,this._container=l,this.container.addComponent(new bt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(n){this.checkDestroyed(),this._automaticDataCollectionEnabled=n}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(n){this._isDeleted=n}checkDestroyed(){if(this.isDeleted)throw Jt.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ki=Lv;function sh(i,n={}){let s=i;typeof n!="object"&&(n={name:n});const l={name:kl,automaticDataCollectionEnabled:!0,...n},c=l.name;if(typeof c!="string"||!c)throw Jt.create("bad-app-name",{appName:String(c)});if(s||(s=Jf()),!s)throw Jt.create("no-options");const f=Vs.get(c);if(f)if(Wn(s,f.options)){if(Wn(l,f.config))return f;throw Jt.create("duplicate-app",{appName:c,mismatchedParam:"config",oldValue:JSON.stringify(f.config),newValue:JSON.stringify(l)})}else throw Jt.create("duplicate-app",{appName:c,mismatchedParam:"options",oldValue:JSON.stringify(f.options),newValue:JSON.stringify(s)});const h=new Vy(c);for(const w of Sl.values())h.addComponent(w);const v=new zv(s,l,h);return Vs.set(c,v),v}function oh(i=kl){const n=Vs.get(i);if(!n&&i===kl&&Jf())return sh();if(!n)throw Jt.create("no-app",{appName:i});return n}function jt(i,n,s){let l=Dv[i]??i;s&&(l+=`-${s}`);const c=l.match(/\s|\//),f=n.match(/\s|\//);if(c||f){const h=[`Unable to register library "${l}" with version "${n}":`];c&&h.push(`library name "${l}" contains illegal characters (whitespace or "/")`),c&&f&&h.push("and"),f&&h.push(`version name "${n}" contains illegal characters (whitespace or "/")`),Ut.warn(h.join(" "));return}en(new bt(`${l}-version`,()=>({library:l,version:n}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bv="firebase-heartbeat-database",Uv=1,yi="firebase-heartbeat-store";let ul=null;function ah(){return ul||(ul=ih(bv,Uv,{upgrade:(i,n)=>{switch(n){case 0:try{i.createObjectStore(yi)}catch(s){console.warn(s)}}}}).catch(i=>{throw Jt.create("idb-open",{originalErrorMessage:i.message})})),ul}async function Fv(i){try{const s=(await ah()).transaction(yi),l=await s.objectStore(yi).get(lh(i));return await s.done,l}catch(n){if(n instanceof Bt)Ut.warn(n.message);else{const s=Jt.create("idb-get",{originalErrorMessage:n==null?void 0:n.message});Ut.warn(s.message)}}}async function lf(i,n){try{const l=(await ah()).transaction(yi,"readwrite");await l.objectStore(yi).put(n,lh(i)),await l.done}catch(s){if(s instanceof Bt)Ut.warn(s.message);else{const l=Jt.create("idb-set",{originalErrorMessage:s==null?void 0:s.message});Ut.warn(l.message)}}}function lh(i){return`${i.name}!${i.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Bv=1024,$v=30;class Vv{constructor(n){this.container=n,this._heartbeatsCache=null;const s=this.container.getProvider("app").getImmediate();this._storage=new Wv(s),this._heartbeatsCachePromise=this._storage.read().then(l=>(this._heartbeatsCache=l,l))}async triggerHeartbeat(){var n,s;try{const c=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),f=uf();if(((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((s=this._heartbeatsCache)==null?void 0:s.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===f||this._heartbeatsCache.heartbeats.some(h=>h.date===f))return;if(this._heartbeatsCache.heartbeats.push({date:f,agent:c}),this._heartbeatsCache.heartbeats.length>$v){const h=Gv(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(h,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(l){Ut.warn(l)}}async getHeartbeatsHeader(){var n;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const s=uf(),{heartbeatsToSend:l,unsentEntries:c}=Hv(this._heartbeatsCache.heartbeats),f=Qf(JSON.stringify({version:2,heartbeats:l}));return this._heartbeatsCache.lastSentHeartbeatDate=s,c.length>0?(this._heartbeatsCache.heartbeats=c,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),f}catch(s){return Ut.warn(s),""}}}function uf(){return new Date().toISOString().substring(0,10)}function Hv(i,n=Bv){const s=[];let l=i.slice();for(const c of i){const f=s.find(h=>h.agent===c.agent);if(f){if(f.dates.push(c.date),cf(s)>n){f.dates.pop();break}}else if(s.push({agent:c.agent,dates:[c.date]}),cf(s)>n){s.pop();break}l=l.slice(1)}return{heartbeatsToSend:s,unsentEntries:l}}class Wv{constructor(n){this.app=n,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return eh()?th().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const s=await Fv(this.app);return s!=null&&s.heartbeats?s:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(n){if(await this._canUseIndexedDBPromise){const l=await this.read();return lf(this.app,{lastSentHeartbeatDate:n.lastSentHeartbeatDate??l.lastSentHeartbeatDate,heartbeats:n.heartbeats})}else return}async add(n){if(await this._canUseIndexedDBPromise){const l=await this.read();return lf(this.app,{lastSentHeartbeatDate:n.lastSentHeartbeatDate??l.lastSentHeartbeatDate,heartbeats:[...l.heartbeats,...n.heartbeats]})}else return}}function cf(i){return Qf(JSON.stringify({version:2,heartbeats:i})).length}function Gv(i){if(i.length===0)return-1;let n=0,s=i[0].date;for(let l=1;l<i.length;l++)i[l].date<s&&(s=i[l].date,n=l);return n}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Kv(i){en(new bt("platform-logger",n=>new iv(n),"PRIVATE")),en(new bt("heartbeat",n=>new Vv(n),"PRIVATE")),jt(_l,of,i),jt(_l,of,"esm2020"),jt("fire-js","")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const El="firebase-js-sdk-policy",qv=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"];let js,uh=!1;function ch(i){if(!qv.some(s=>i.startsWith(s)&&(i.length===s.length||i.charAt(s.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${i}`);return i}function Qv(){if(js===void 0){js=null;const i=typeof window<"u"?window.trustedTypes:void 0;if(i!=null&&i.createPolicy)try{js=i.createPolicy(El,{createScriptURL:ch})}catch{uh=!0}}return js}function dh(i,n){ch(n);const s=Qv();if(s){i.src=s.createScriptURL(n);return}try{i.src=n}catch(l){throw uh&&Ut.error(`Unable to load ${n} because this page requires Trusted Types for scripts but does not allow the "${El}" Trusted Types policy. To fix this, add "${El}" to the trusted-types directive of the page's Content-Security-Policy.`),l}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */Kv("");var Yv="firebase",Jv="13.4.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */jt(Yv,Jv,"app");function fh(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const Xv=fh,hh=new Qn("auth","Firebase",fh());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Hs=new Al("@firebase/auth");function bs(i,...n){Hs.logLevel<=ce.WARN&&Hs.warn(`Auth (${ki}): ${i}`,...n)}function Us(i,...n){Hs.logLevel<=ce.ERROR&&Hs.error(`Auth (${ki}): ${i}`,...n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ft(i,...n){throw Ll(i,...n)}function Pt(i,...n){return Ll(i,...n)}function Xs(i,n,s){const l={...Xv(),[n]:s};return new Qn("auth","Firebase",l).create(n,{appName:i.name})}function Vn(i){return Xs(i,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Zv(i,n,s){const l=s;if(!(n instanceof l))throw l.name!==n.constructor.name&&Ft(i,"argument-error"),Xs(i,"argument-error",`Type of ${n.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Ll(i,...n){if(typeof i!="string"){const s=n[0],l=[...n.slice(1)];return l[0]&&(l[0].appName=i.name),i._errorFactory.create(s,...l)}return hh.create(i,...n)}function K(i,n,...s){if(!i)throw Ll(n,...s)}function Xt(i){const n="INTERNAL ASSERTION FAILED: "+i;throw Us(n),new Error(n)}function tn(i,n){i||Xt(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Il(){var i;return typeof self<"u"&&((i=self.location)==null?void 0:i.href)||""}function e0(){return df()==="http:"||df()==="https:"}function df(){var i;return typeof self<"u"&&((i=self.location)==null?void 0:i.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function t0(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(e0()||Zf()||"connection"in navigator)?navigator.onLine:!0}function n0(){if(typeof navigator>"u")return null;const i=navigator;return i.languages&&i.languages[0]||i.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Si{constructor(n,s){this.shortDelay=n,this.longDelay=s,tn(s>n,"Short delay should be less than long delay!"),this.isMobile=Iy()||Cy()}get(){return t0()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Dl(i,n){tn(i.emulator,"Emulator should always be set here");const{url:s}=i.emulator;return n?`${s}${n.startsWith("/")?n.slice(1):n}`:s}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ph{static initialize(n,s,l){this.fetchImpl=n,s&&(this.headersImpl=s),l&&(this.responseImpl=l)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Xt("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Xt("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Xt("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const r0={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const i0=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],s0=new Si(3e4,6e4);function Ol(i,n){return i.tenantId&&!n.tenantId?{...n,tenantId:i.tenantId}:n}async function xr(i,n,s,l,c={}){return mh(i,c,async()=>{let f={},h={};l&&(n==="GET"?h=l:f={body:JSON.stringify(l)});const v=_i({...h,key:i.config.apiKey}).slice(1),w=await i._getAdditionalHeaders();w["Content-Type"]="application/json",i.languageCode&&(w["X-Firebase-Locale"]=i.languageCode);const I={method:n,headers:w,...f};return Ty()||(I.referrerPolicy="strict-origin-when-cross-origin"),i.emulatorConfig&&Rl(i.emulatorConfig.host)&&(I.credentials="include"),ph.fetch()(await gh(i,i.config.apiHost,s,v),I)})}async function mh(i,n,s){i._canInitEmulator=!1;const l={...r0,...n};try{const c=new a0(i),f=await Promise.race([s(),c.promise]);c.clearNetworkTimeout();const h=await f.json();if("needConfirmation"in h)throw zs(i,"account-exists-with-different-credential",h);if(f.ok&&!("errorMessage"in h))return h;{const v=f.ok?h.errorMessage:h.error.message,[w,I]=v.split(" : ");if(w==="FEDERATED_USER_ID_ALREADY_LINKED")throw zs(i,"credential-already-in-use",h);if(w==="EMAIL_EXISTS")throw zs(i,"email-already-in-use",h);if(w==="USER_DISABLED")throw zs(i,"user-disabled",h);const A=l[w]||w.toLowerCase().replace(/[_\s]+/g,"-");if(I)throw Xs(i,A,I);Ft(i,A)}}catch(c){if(c instanceof Bt)throw c;Ft(i,"network-request-failed",{message:String(c)})}}async function o0(i,n,s,l,c={}){const f=await xr(i,n,s,l,c);return"mfaPendingCredential"in f&&Ft(i,"multi-factor-auth-required",{_serverResponse:f}),f}async function gh(i,n,s,l){const c=`${n}${s}?${l}`,f=i,h=f.config.emulator?Dl(i.config,c):`${i.config.apiScheme}://${c}`;return i0.includes(s)&&(await f._persistenceManagerAvailable,f._getPersistenceType()==="COOKIE")?f._getPersistence()._getFinalTarget(h).toString():h}class a0{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(n){this.auth=n,this.timer=null,this.promise=new Promise((s,l)=>{this.timer=setTimeout(()=>l(Pt(this.auth,"network-request-failed")),s0.get())})}}function zs(i,n,s){const l={appName:i.name};s.email&&(l.email=s.email),s.phoneNumber&&(l.phoneNumber=s.phoneNumber);const c=Pt(i,n,l);return c.customData._tokenResponse=s,c}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function l0(i,n){return xr(i,"POST","/v1/accounts:delete",n)}async function Ws(i,n){return xr(i,"POST","/v1/accounts:lookup",n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mi(i){if(i)try{const n=new Date(Number(i));if(!isNaN(n.getTime()))return n.toUTCString()}catch{}}async function u0(i,n=!1){const s=vt(i),l=await s.getIdToken(n),c=jl(l);K(c&&c.exp&&c.auth_time&&c.iat,s.auth,"internal-error");const f=typeof c.firebase=="object"?c.firebase:void 0,h=f==null?void 0:f.sign_in_provider;return{claims:c,token:l,authTime:mi(cl(c.auth_time)),issuedAtTime:mi(cl(c.iat)),expirationTime:mi(cl(c.exp)),signInProvider:h||null,signInSecondFactor:(f==null?void 0:f.sign_in_second_factor)||null}}function cl(i){return Number(i)*1e3}function jl(i){const[n,s,l]=i.split(".");if(n===void 0||s===void 0||l===void 0)return Us("JWT malformed, contained fewer than 3 sections"),null;try{const c=Yf(s);return c?JSON.parse(c):(Us("Failed to decode base64 JWT payload"),null)}catch(c){return Us("Caught error parsing JWT payload as JSON",c==null?void 0:c.toString()),null}}function ff(i){const n=jl(i);return K(n,"internal-error"),K(typeof n.exp<"u","internal-error"),K(typeof n.iat<"u","internal-error"),Number(n.exp)-Number(n.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function vi(i,n,s=!1){if(s)return n;try{return await n}catch(l){throw yh(l)&&i.auth.currentUser===i&&await i.auth.signOut(),l}}function yh(i){return i instanceof Bt?i.code==="auth/user-disabled"||i.code==="auth/user-token-expired":!1}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class c0{constructor(n){this.user=n,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(n){if(n){const s=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),s}else{this.errorBackoff=3e4;const l=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,l)}}schedule(n=!1){if(!this.isRunning)return;const s=this.getInterval(n);this.timerId=setTimeout(async()=>{await this.iteration()},s)}async iteration(){try{await this.user.getIdToken(!0)}catch(n){(n==null?void 0:n.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tl{constructor(n,s){this.createdAt=n,this.lastLoginAt=s,this._initializeTime()}_initializeTime(){this.lastSignInTime=mi(this.lastLoginAt),this.creationTime=mi(this.createdAt)}_copy(n){this.createdAt=n.createdAt,this.lastLoginAt=n.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Gs(i){var M;const n=i.auth,s=await i.getIdToken(),l=await vi(i,Ws(n,{idToken:s}));K(l==null?void 0:l.users.length,n,"internal-error");const c=l.users[0];i._notifyReloadListener(c);const f=(M=c.providerUserInfo)!=null&&M.length?vh(c.providerUserInfo):[],h=f0(i.providerData,f),v=i.isAnonymous,w=!(i.email&&c.passwordHash)&&!(h!=null&&h.length),I=v?w:!1,A={uid:c.localId,displayName:c.displayName||null,photoURL:c.photoUrl||null,email:c.email||null,emailVerified:c.emailVerified||!1,phoneNumber:c.phoneNumber||null,tenantId:c.tenantId||null,providerData:h,metadata:new Tl(c.createdAt,c.lastLoginAt),isAnonymous:I};Object.assign(i,A)}async function d0(i){const n=vt(i);await Gs(n),await n.auth._persistUserIfCurrent(n),n.auth._notifyListenersIfCurrent(n)}function f0(i,n){return[...i.filter(l=>!n.some(c=>c.providerId===l.providerId)),...n]}function vh(i){return i.map(({providerId:n,...s})=>({providerId:n,uid:s.rawId||"",displayName:s.displayName||null,email:s.email||null,phoneNumber:s.phoneNumber||null,photoURL:s.photoUrl||null}))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function h0(i,n){const s=await mh(i,{},async()=>{const l=_i({grant_type:"refresh_token",refresh_token:n}).slice(1),{tokenApiHost:c,apiKey:f}=i.config,h=await gh(i,c,"/v1/token",`key=${f}`),v=await i._getAdditionalHeaders();v["Content-Type"]="application/x-www-form-urlencoded";const w={method:"POST",headers:v,body:l};return i.emulatorConfig&&Rl(i.emulatorConfig.host)&&(w.credentials="include"),ph.fetch()(h,w)});return{accessToken:s.access_token,expiresIn:s.expires_in,refreshToken:s.refresh_token}}async function p0(i,n){return xr(i,"POST","/v2/accounts:revokeToken",Ol(i,n))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kr{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(n){K(n.idToken,"internal-error"),K(typeof n.idToken<"u","internal-error"),K(typeof n.refreshToken<"u","internal-error");const s="expiresIn"in n&&typeof n.expiresIn<"u"?Number(n.expiresIn):ff(n.idToken);this.updateTokensAndExpiration(n.idToken,n.refreshToken,s)}updateFromIdToken(n){K(n.length!==0,"internal-error");const s=ff(n);this.updateTokensAndExpiration(n,null,s)}async getToken(n,s=!1){return!s&&this.accessToken&&!this.isExpired?this.accessToken:(K(this.refreshToken,n,"user-token-expired"),this.refreshToken?(await this.refresh(n,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(n,s){const{accessToken:l,refreshToken:c,expiresIn:f}=await h0(n,s);this.updateTokensAndExpiration(l,c,Number(f))}updateTokensAndExpiration(n,s,l){this.refreshToken=s||null,this.accessToken=n||null,this.expirationTime=Date.now()+l*1e3}static fromJSON(n,s){const{refreshToken:l,accessToken:c,expirationTime:f}=s,h=new kr;return l&&(K(typeof l=="string","internal-error",{appName:n}),h.refreshToken=l),c&&(K(typeof c=="string","internal-error",{appName:n}),h.accessToken=c),f&&(K(typeof f=="number","internal-error",{appName:n}),h.expirationTime=f),h}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(n){this.accessToken=n.accessToken,this.refreshToken=n.refreshToken,this.expirationTime=n.expirationTime}_clone(){return Object.assign(new kr,this.toJSON())}_performRefresh(){return Xt("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Sn(i,n){K(typeof i=="string"||typeof i>"u","internal-error",{appName:n})}class xt{constructor({uid:n,auth:s,stsTokenManager:l,...c}){this.providerId="firebase",this.proactiveRefresh=new c0(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=n,this.auth=s,this.stsTokenManager=l,this.accessToken=l.accessToken,this.displayName=c.displayName||null,this.email=c.email||null,this.emailVerified=c.emailVerified||!1,this.phoneNumber=c.phoneNumber||null,this.photoURL=c.photoURL||null,this.isAnonymous=c.isAnonymous||!1,this.tenantId=c.tenantId||null,this.providerData=c.providerData?[...c.providerData]:[],this.metadata=new Tl(c.createdAt||void 0,c.lastLoginAt||void 0)}async getIdToken(n){const s=await vi(this,this.stsTokenManager.getToken(this.auth,n));return K(s,this.auth,"internal-error"),this.accessToken!==s&&(this.accessToken=s,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),s}getIdTokenResult(n){return u0(this,n)}reload(){return d0(this)}_assign(n){this!==n&&(K(this.uid===n.uid,this.auth,"internal-error"),this.displayName=n.displayName,this.photoURL=n.photoURL,this.email=n.email,this.emailVerified=n.emailVerified,this.phoneNumber=n.phoneNumber,this.isAnonymous=n.isAnonymous,this.tenantId=n.tenantId,this.providerData=n.providerData.map(s=>({...s})),this.metadata._copy(n.metadata),this.stsTokenManager._assign(n.stsTokenManager))}_clone(n){const s=new xt({...this,auth:n,stsTokenManager:this.stsTokenManager._clone()});return s.metadata._copy(this.metadata),s}_onReload(n){K(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=n,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(n){this.reloadListener?this.reloadListener(n):this.reloadUserInfo=n}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(n,s=!1){let l=!1;n.idToken&&n.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(n),l=!0),s&&await Gs(this),await this.auth._persistUserIfCurrent(this),l&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Ot(this.auth.app))return Promise.reject(Vn(this.auth));const n=await this.getIdToken();return await vi(this,l0(this.auth,{idToken:n})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(n=>({...n})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(n,s){const l=s.displayName??void 0,c=s.email??void 0,f=s.phoneNumber??void 0,h=s.photoURL??void 0,v=s.tenantId??void 0,w=s._redirectEventId??void 0,I=s.createdAt??void 0,A=s.lastLoginAt??void 0,{uid:M,emailVerified:T,isAnonymous:q,providerData:ae,stsTokenManager:Q}=s;K(M&&Q,n,"internal-error");const ne=kr.fromJSON(this.name,Q);K(typeof M=="string",n,"internal-error"),Sn(l,n.name),Sn(c,n.name),K(typeof T=="boolean",n,"internal-error"),K(typeof q=="boolean",n,"internal-error"),Sn(f,n.name),Sn(h,n.name),Sn(v,n.name),Sn(w,n.name),Sn(I,n.name),Sn(A,n.name);const Pe=new xt({uid:M,auth:n,email:c,emailVerified:T,displayName:l,isAnonymous:q,photoURL:h,phoneNumber:f,tenantId:v,stsTokenManager:ne,createdAt:I,lastLoginAt:A});return ae&&Array.isArray(ae)&&(Pe.providerData=ae.map(De=>({...De}))),w&&(Pe._redirectEventId=w),Pe}static async _fromIdTokenResponse(n,s,l=!1){const c=new kr;c.updateFromServerResponse(s);const f=new xt({uid:s.localId,auth:n,stsTokenManager:c,isAnonymous:l});return await Gs(f),f}static async _fromGetAccountInfoResponse(n,s,l){const c=s.users[0];K(c.localId!==void 0,"internal-error");const f=c.providerUserInfo!==void 0?vh(c.providerUserInfo):[],h=!(c.email&&c.passwordHash)&&!(f!=null&&f.length),v=new kr;v.updateFromIdToken(l);const w=new xt({uid:c.localId,auth:n,stsTokenManager:v,isAnonymous:h}),I={uid:c.localId,displayName:c.displayName||null,photoURL:c.photoUrl||null,email:c.email||null,emailVerified:c.emailVerified||!1,phoneNumber:c.phoneNumber||null,tenantId:c.tenantId||null,providerData:f,metadata:new Tl(c.createdAt,c.lastLoginAt),isAnonymous:!(c.email&&c.passwordHash)&&!(f!=null&&f.length)};return Object.assign(w,I),w}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hf=new Map;function Zt(i){tn(i instanceof Function,"Expected a class definition");let n=hf.get(i);return n?(tn(n instanceof i,"Instance stored in cache mismatched with class"),n):(n=new i,hf.set(i,n),n)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wh{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(n,s){this.storage[n]=s}async _get(n){const s=this.storage[n];return s===void 0?null:s}async _remove(n){delete this.storage[n]}_addListener(n,s){}_removeListener(n,s){}}wh.type="NONE";const pf=wh;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Fs(i,n,s){return`firebase:${i}:${n}:${s}`}class Hn{constructor(n,s,l){this.persistence=n,this.auth=s,this.userKey=l;const{config:c,name:f}=this.auth;this.fullUserKey=Fs(this.userKey,c.apiKey,f),this.fullPersistenceKey=Fs("persistence",c.apiKey,f),this.boundEventHandler=s._onStorageEvent.bind(s);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(n){return this.persistence._set(this.fullUserKey,n.toJSON())}async getCurrentUser(){const n=await this.persistence._get(this.fullUserKey);if(!n)return null;if(typeof n=="string"){const s=await Ws(this.auth,{idToken:n}).catch(()=>{});return s?xt._fromGetAccountInfoResponse(this.auth,s,n):null}return xt._fromJSON(this.auth,n)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(n){if(this.persistence===n)return;const s=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=n,s)return this.setCurrentUser(s)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(n,s,l="authUser"){if(!s.length)return new Hn(Zt(pf),n,l);const c=Fs(l,n.config.apiKey,n.name);let f=null,h=null;const v=new Set;for(const T of s){let q=null;try{q=await T._get(c)}catch{v.add(T);continue}try{if(q){let ae;if(typeof q=="string"){const Q=await Ws(n,{idToken:q}).catch(()=>{});if(!Q)break;ae=await xt._fromGetAccountInfoResponse(n,Q,q)}else ae=xt._fromJSON(n,q);f=ae,h=T;break}}catch{}}const w=(await Promise.all(s.map(async T=>{try{if(await T._isAvailable())return T;T._lastProbeTimedOut&&v.add(T)}catch{return}}))).filter(T=>T);let I=w[0]||Zt(pf),A=null;h&&f&&(h!==I&&(A=f),I=h);const M=w.filter(T=>T._shouldAllowMigration);return!I._shouldAllowMigration||!M.length?new Hn(I,n,l):(I=M[0],A&&await I._set(c,A.toJSON()),await Promise.all(s.map(async T=>{if(T!==I&&!v.has(T))try{await T._remove(c)}catch{}})),new Hn(I,n,l))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mf(i){const n=i.toLowerCase();if(n.includes("opera/")||n.includes("opr/")||n.includes("opios/"))return"Opera";if(Eh(n))return"IEMobile";if(n.includes("msie")||n.includes("trident/"))return"IE";if(n.includes("edge/"))return"Edge";if(_h(n))return"Firefox";if(n.includes("silk/"))return"Silk";if(Th(n))return"Blackberry";if(Ch(n))return"Webos";if(kh(n))return"Safari";if((n.includes("chrome/")||Sh(n))&&!n.includes("edge/"))return"Chrome";if(Ih(n))return"Android";{const s=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,l=i.match(s);if((l==null?void 0:l.length)===2)return l[1]}return"Other"}function _h(i=He()){return/firefox\//i.test(i)}function kh(i=He()){const n=i.toLowerCase();return n.includes("safari/")&&!n.includes("chrome/")&&!n.includes("crios/")&&!n.includes("android")}function Sh(i=He()){return/crios\//i.test(i)}function Eh(i=He()){return/iemobile/i.test(i)}function Ih(i=He()){return/android/i.test(i)}function Th(i=He()){return/blackberry/i.test(i)}function Ch(i=He()){return/webos/i.test(i)}function zl(i=He()){return/iphone|ipad|ipod/i.test(i)||/macintosh/i.test(i)&&/mobile/i.test(i)}function m0(i=He()){var n;return zl(i)&&!!((n=window.navigator)!=null&&n.standalone)}function g0(){return xy()&&document.documentMode===10}function xh(i=He()){return zl(i)||Ih(i)||Ch(i)||Th(i)||/windows phone/i.test(i)||Eh(i)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ph(i,n=[]){let s;switch(i){case"Browser":s=mf(He());break;case"Worker":s=`${mf(He())}-${i}`;break;default:s=i}const l=n.length?n.join(","):"FirebaseCore-web";return`${s}/JsCore/${ki}/${l}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class y0{constructor(n){this.auth=n,this.queue=[]}pushCallback(n,s){const l=f=>new Promise((h,v)=>{try{const w=n(f);h(w)}catch(w){v(w)}});l.onAbort=s,this.queue.push(l);const c=this.queue.length-1;return()=>{this.queue[c]=()=>Promise.resolve()}}async runMiddleware(n){if(this.auth.currentUser===n)return;const s=[];try{for(const l of this.queue)await l(n),l.onAbort&&s.push(l.onAbort)}catch(l){s.reverse();for(const c of s)try{c()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:l==null?void 0:l.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function v0(i,n={}){return xr(i,"GET","/v2/passwordPolicy",Ol(i,n))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const w0=6;class _0{constructor(n){var l;const s=n.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=s.minPasswordLength??w0,s.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=s.maxPasswordLength),s.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=s.containsLowercaseCharacter),s.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=s.containsUppercaseCharacter),s.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=s.containsNumericCharacter),s.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=s.containsNonAlphanumericCharacter),this.enforcementState=n.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((l=n.allowedNonAlphanumericCharacters)==null?void 0:l.join(""))??"",this.forceUpgradeOnSignin=n.forceUpgradeOnSignin??!1,this.schemaVersion=n.schemaVersion}validatePassword(n){const s={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(n,s),this.validatePasswordCharacterOptions(n,s),s.isValid&&(s.isValid=s.meetsMinPasswordLength??!0),s.isValid&&(s.isValid=s.meetsMaxPasswordLength??!0),s.isValid&&(s.isValid=s.containsLowercaseLetter??!0),s.isValid&&(s.isValid=s.containsUppercaseLetter??!0),s.isValid&&(s.isValid=s.containsNumericCharacter??!0),s.isValid&&(s.isValid=s.containsNonAlphanumericCharacter??!0),s}validatePasswordLengthOptions(n,s){const l=this.customStrengthOptions.minPasswordLength,c=this.customStrengthOptions.maxPasswordLength;l&&(s.meetsMinPasswordLength=n.length>=l),c&&(s.meetsMaxPasswordLength=n.length<=c)}validatePasswordCharacterOptions(n,s){this.updatePasswordCharacterOptionsStatuses(s,!1,!1,!1,!1);let l;for(let c=0;c<n.length;c++)l=n.charAt(c),this.updatePasswordCharacterOptionsStatuses(s,l>="a"&&l<="z",l>="A"&&l<="Z",l>="0"&&l<="9",this.allowedNonAlphanumericCharacters.includes(l))}updatePasswordCharacterOptionsStatuses(n,s,l,c,f){this.customStrengthOptions.containsLowercaseLetter&&(n.containsLowercaseLetter||(n.containsLowercaseLetter=s)),this.customStrengthOptions.containsUppercaseLetter&&(n.containsUppercaseLetter||(n.containsUppercaseLetter=l)),this.customStrengthOptions.containsNumericCharacter&&(n.containsNumericCharacter||(n.containsNumericCharacter=c)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(n.containsNonAlphanumericCharacter||(n.containsNonAlphanumericCharacter=f))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class k0{constructor(n,s,l,c){this.app=n,this.heartbeatServiceProvider=s,this.appCheckServiceProvider=l,this.config=c,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new gf(this),this.idTokenSubscription=new gf(this),this.beforeStateQueue=new y0(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=hh,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=n.name,this.clientVersion=c.sdkClientVersion,this._persistenceManagerAvailable=new Promise(f=>this._resolvePersistenceManagerAvailable=f)}_initializeWithPersistence(n,s){return s&&(this._popupRedirectResolver=Zt(s)),this._initializationPromise=this.queue(async()=>{var l,c,f;if(!this._deleted){try{this.persistenceManager=await Hn.create(this,n)}catch(h){bs(`Failed to initialize persistence: ${h}`),this.persistenceManager=await Hn.create(this,[])}finally{(l=this._resolvePersistenceManagerAvailable)==null||l.call(this)}if(!this._deleted){if((c=this._popupRedirectResolver)!=null&&c._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(s)}catch(h){bs(`Failed to initialize current user: ${h}`)}this.lastNotifiedUid=((f=this.currentUser)==null?void 0:f.uid)||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const n=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!n)){if(this.currentUser&&n&&this.currentUser.uid===n.uid){this._currentUser._assign(n),await this.currentUser.getIdToken();return}await this._updateCurrentUser(n,!0)}}async initializeCurrentUserFromIdToken(n){try{const s=await Ws(this,{idToken:n}),l=await xt._fromGetAccountInfoResponse(this,s,n);await this.directlySetCurrentUser(l)}catch(s){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",s),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(n){var f;if(Ot(this.app)){const h=this.app.settings.authIdToken;return h?new Promise(v=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(h).then(v,v))}):this.directlySetCurrentUser(null)}const s=await this.assertedPersistence.getCurrentUser();let l=s,c=!1;if(n&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const h=(f=this.redirectUser)==null?void 0:f._redirectEventId,v=l==null?void 0:l._redirectEventId,w=await this.tryRedirectSignIn(n);(!h||h===v)&&(w!=null&&w.user)&&(l=w.user,c=!0)}if(!l)return this.directlySetCurrentUser(null);if(!l._redirectEventId){if(c)try{await this.beforeStateQueue.runMiddleware(l)}catch(h){l=s,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(h))}return l?this.reloadAndSetCurrentUserOrClear(l):this.directlySetCurrentUser(null)}return K(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===l._redirectEventId?this.directlySetCurrentUser(l):this.reloadAndSetCurrentUserOrClear(l)}async tryRedirectSignIn(n){let s=null;try{s=await this._popupRedirectResolver._completeRedirectFn(this,n,!0)}catch{await this._setRedirectUser(null)}return s}async reloadAndSetCurrentUserOrClear(n){try{await Gs(n)}catch(s){if(yh(s))return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(n)}useDeviceLanguage(){this.languageCode=n0()}async _delete(){this._deleted=!0}async updateCurrentUser(n){if(Ot(this.app))return Promise.reject(Vn(this));const s=n?vt(n):null;return s&&K(s.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(s&&s._clone(this))}async _updateCurrentUser(n,s=!1){if(!this._deleted)return n&&K(this.tenantId===n.tenantId,this,"tenant-id-mismatch"),s||await this.beforeStateQueue.runMiddleware(n),this.queue(async()=>{await this.directlySetCurrentUser(n),this.notifyAuthListeners()})}async signOut(){return Ot(this.app)?Promise.reject(Vn(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(n){return Ot(this.app)?Promise.reject(Vn(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Zt(n))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(n){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const s=this._getPasswordPolicyInternal();return s.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):s.validatePassword(n)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const n=await v0(this),s=new _0(n);this.tenantId===null?this._projectPasswordPolicy=s:this._tenantPasswordPolicies[this.tenantId]=s}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(n){this._errorFactory=new Qn("auth","Firebase",n())}onAuthStateChanged(n,s,l){return this.registerStateListener(this.authStateSubscription,n,s,l)}beforeAuthStateChanged(n,s){return this.beforeStateQueue.pushCallback(n,s)}onIdTokenChanged(n,s,l){return this.registerStateListener(this.idTokenSubscription,n,s,l)}authStateReady(){return new Promise((n,s)=>{if(this.currentUser)n();else{const l=this.onAuthStateChanged(()=>{l(),n()},s)}})}async revokeAccessToken(n){if(this.currentUser){const s=await this.currentUser.getIdToken(),l={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:n,idToken:s};this.tenantId!=null&&(l.tenantId=this.tenantId),await p0(this,l)}}toJSON(){var n;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(n=this._currentUser)==null?void 0:n.toJSON()}}async _setRedirectUser(n,s){const l=await this.getOrInitRedirectPersistenceManager(s);return n===null?l.removeCurrentUser():l.setCurrentUser(n)}async getOrInitRedirectPersistenceManager(n){if(!this.redirectPersistenceManager){const s=n&&Zt(n)||this._popupRedirectResolver;K(s,this,"argument-error"),this.redirectPersistenceManager=await Hn.create(this,[Zt(s._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(n){var s,l;return this._isInitialized&&await this.queue(async()=>{}),((s=this._currentUser)==null?void 0:s._redirectEventId)===n?this._currentUser:((l=this.redirectUser)==null?void 0:l._redirectEventId)===n?this.redirectUser:null}async _persistUserIfCurrent(n){if(n===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(n))}_notifyListenersIfCurrent(n){n===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var s;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const n=((s=this.currentUser)==null?void 0:s.uid)??null;this.lastNotifiedUid!==n&&(this.lastNotifiedUid=n,this.authStateSubscription.next(this.currentUser))}registerStateListener(n,s,l,c){if(this._deleted)return()=>{};const f=typeof s=="function"?s:s.next.bind(s);let h=!1;const v=this._isInitialized?Promise.resolve():this._initializationPromise;if(K(v,this,"internal-error"),v.then(()=>{h||f(this.currentUser)}).catch(w=>{if(!h)if(typeof s!="function"&&s.error)s.error(w);else if(l)l(w);else throw w}),typeof s=="function"){const w=n.addObserver(s,l,c);return()=>{h=!0,w()}}else{const w=n.addObserver(s);return()=>{h=!0,w()}}}async directlySetCurrentUser(n){if(this.currentUser&&this.currentUser!==n&&this._currentUser._stopProactiveRefresh(),n&&this.isProactiveRefreshEnabled&&n._startProactiveRefresh(),this.currentUser=n,this.persistenceManager)try{n?await this.persistenceManager.setCurrentUser(n):await this.persistenceManager.removeCurrentUser()}catch(s){const l=(s==null?void 0:s.message)||String(s),c=Xs(this,"internal-error",`An internal AuthError has occurred: ${l}`);throw c.customData={originalError:s},c}}queue(n){return this.operations=this.operations.then(n,n),this.operations}get assertedPersistence(){return K(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(n){!n||this.frameworks.includes(n)||(this.frameworks.push(n),this.frameworks.sort(),this.clientVersion=Ph(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var c;const n={"X-Client-Version":this.clientVersion};this.app.options.appId&&(n["X-Firebase-gmpid"]=this.app.options.appId);const s=await((c=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:c.getHeartbeatsHeader());s&&(n["X-Firebase-Client"]=s);const l=await this._getAppCheckToken();return l&&(n["X-Firebase-AppCheck"]=l),n}async _getAppCheckToken(){var s;if(Ot(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const n=await((s=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:s.getToken());return n!=null&&n.error&&bs(`Error while retrieving App Check token: ${n.error}`),n==null?void 0:n.token}}function Zs(i){return vt(i)}class gf{constructor(n){this.auth=n,this.observer=null,this.addObserver=My(s=>this.observer=s)}get next(){return K(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let bl={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function S0(i){bl=i}function E0(i){return bl.loadJS(i)}function I0(){return bl.gapiScript}function T0(i){return`__${i}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function C0(i,n){const s=Cr(i,"auth");if(s.isInitialized()){const c=s.getImmediate(),f=s.getOptions();if(Wn(f,n??{}))return c;Ft(c,"already-initialized")}return s.initialize({options:n})}function x0(i,n){const s=(n==null?void 0:n.persistence)||[],l=(Array.isArray(s)?s:[s]).map(Zt);n!=null&&n.errorMap&&i._updateErrorMap(n.errorMap),i._initializeWithPersistence(l,n==null?void 0:n.popupRedirectResolver)}function P0(i,n,s){const l=Zs(i);K(/^https?:\/\//.test(n),l,"invalid-emulator-scheme");const c=!1,f=Nh(n),{host:h,port:v}=N0(n),w=v===null?"":`:${v}`,I={url:`${f}//${h}${w}/`},A=Object.freeze({host:h,port:v,protocol:f.replace(":",""),options:Object.freeze({disableWarnings:c})});if(!l._canInitEmulator){K(l.config.emulator&&l.emulatorConfig,l,"emulator-config-failed"),K(Wn(I,l.config.emulator)&&Wn(A,l.emulatorConfig),l,"emulator-config-failed");return}l.config.emulator=I,l.emulatorConfig=A,l.settings.appVerificationDisabledForTesting=!0,Rl(h)?Uy(`${f}//${h}${w}`):R0()}function Nh(i){const n=i.indexOf(":");return n<0?"":i.substr(0,n+1)}function N0(i){const n=Nh(i),s=/(\/\/)?([^?#/]+)/.exec(i.substr(n.length));if(!s)return{host:"",port:null};const l=s[2].split("@").pop()||"",c=/^(\[[^\]]+\])(:|$)/.exec(l);if(c){const f=c[1];return{host:f,port:yf(l.substr(f.length+1))}}else{const[f,h]=l.split(":");return{host:f,port:yf(h)}}}function yf(i){if(!i)return null;const n=Number(i);return isNaN(n)?null:n}function R0(){function i(){const n=document.createElement("p"),s=n.style;n.innerText="Running in emulator mode. Do not use with production credentials.",s.position="fixed",s.width="100%",s.backgroundColor="#ffffff",s.border=".1em solid #000000",s.color="#b50000",s.bottom="0px",s.left="0px",s.margin="0px",s.zIndex="10000",s.textAlign="center",n.classList.add("firebase-emulator-warning"),document.body.appendChild(n)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",i):i())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Rh{constructor(n,s){this.providerId=n,this.signInMethod=s}toJSON(){return Xt("not implemented")}_getIdTokenResponse(n){return Xt("not implemented")}_linkToIdToken(n,s){return Xt("not implemented")}_getReauthenticationResolver(n){return Xt("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Sr(i,n){return o0(i,"POST","/v1/accounts:signInWithIdp",Ol(i,n))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const A0="http://localhost";class Gn extends Rh{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(n){const s=new Gn(n.providerId,n.signInMethod);return n.idToken||n.accessToken?(n.idToken&&(s.idToken=n.idToken),n.accessToken&&(s.accessToken=n.accessToken),n.nonce&&!n.pendingToken&&(s.nonce=n.nonce),n.pendingToken&&(s.pendingToken=n.pendingToken)):n.oauthToken&&n.oauthTokenSecret?(s.accessToken=n.oauthToken,s.secret=n.oauthTokenSecret):Ft("argument-error"),s}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(n){const s=typeof n=="string"?JSON.parse(n):n,{providerId:l,signInMethod:c,...f}=s;if(!l||!c)return null;const h=new Gn(l,c);return h.idToken=f.idToken||void 0,h.accessToken=f.accessToken||void 0,h.secret=f.secret,h.nonce=f.nonce,h.pendingToken=f.pendingToken||null,h}_getIdTokenResponse(n){const s=this.buildRequest();return Sr(n,s)}_linkToIdToken(n,s){const l=this.buildRequest();return l.idToken=s,Sr(n,l)}_getReauthenticationResolver(n){const s=this.buildRequest();return s.autoCreate=!1,Sr(n,s)}buildRequest(){const n={requestUri:A0,returnSecureToken:!0};if(this.pendingToken)n.pendingToken=this.pendingToken;else{const s={};this.idToken&&(s.id_token=this.idToken),this.accessToken&&(s.access_token=this.accessToken),this.secret&&(s.oauth_token_secret=this.secret),s.providerId=this.providerId,this.nonce&&!this.pendingToken&&(s.nonce=this.nonce),n.postBody=_i(s)}return n}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ul{constructor(n){this.providerId=n,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(n){this.defaultLanguageCode=n}setCustomParameters(n){return this.customParameters=n,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ei extends Ul{constructor(){super(...arguments),this.scopes=[]}addScope(n){return this.scopes.includes(n)||this.scopes.push(n),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class En extends Ei{constructor(){super("facebook.com")}static credential(n){return Gn._fromParams({providerId:En.PROVIDER_ID,signInMethod:En.FACEBOOK_SIGN_IN_METHOD,accessToken:n})}static credentialFromResult(n){return En.credentialFromTaggedObject(n)}static credentialFromError(n){return En.credentialFromTaggedObject(n.customData||{})}static credentialFromTaggedObject({_tokenResponse:n}){if(!n||!("oauthAccessToken"in n)||!n.oauthAccessToken)return null;try{return En.credential(n.oauthAccessToken)}catch{return null}}}En.FACEBOOK_SIGN_IN_METHOD="facebook.com";En.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yt extends Ei{constructor(){super("google.com"),this.addScope("profile")}static credential(n,s){return Gn._fromParams({providerId:Yt.PROVIDER_ID,signInMethod:Yt.GOOGLE_SIGN_IN_METHOD,idToken:n,accessToken:s})}static credentialFromResult(n){return Yt.credentialFromTaggedObject(n)}static credentialFromError(n){return Yt.credentialFromTaggedObject(n.customData||{})}static credentialFromTaggedObject({_tokenResponse:n}){if(!n)return null;const{oauthIdToken:s,oauthAccessToken:l}=n;if(!s&&!l)return null;try{return Yt.credential(s,l)}catch{return null}}}Yt.GOOGLE_SIGN_IN_METHOD="google.com";Yt.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class In extends Ei{constructor(){super("github.com")}static credential(n){return Gn._fromParams({providerId:In.PROVIDER_ID,signInMethod:In.GITHUB_SIGN_IN_METHOD,accessToken:n})}static credentialFromResult(n){return In.credentialFromTaggedObject(n)}static credentialFromError(n){return In.credentialFromTaggedObject(n.customData||{})}static credentialFromTaggedObject({_tokenResponse:n}){if(!n||!("oauthAccessToken"in n)||!n.oauthAccessToken)return null;try{return In.credential(n.oauthAccessToken)}catch{return null}}}In.GITHUB_SIGN_IN_METHOD="github.com";In.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tn extends Ei{constructor(){super("twitter.com")}static credential(n,s){return Gn._fromParams({providerId:Tn.PROVIDER_ID,signInMethod:Tn.TWITTER_SIGN_IN_METHOD,oauthToken:n,oauthTokenSecret:s})}static credentialFromResult(n){return Tn.credentialFromTaggedObject(n)}static credentialFromError(n){return Tn.credentialFromTaggedObject(n.customData||{})}static credentialFromTaggedObject({_tokenResponse:n}){if(!n)return null;const{oauthAccessToken:s,oauthTokenSecret:l}=n;if(!s||!l)return null;try{return Tn.credential(s,l)}catch{return null}}}Tn.TWITTER_SIGN_IN_METHOD="twitter.com";Tn.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tr{constructor(n){this.user=n.user,this.providerId=n.providerId,this._tokenResponse=n._tokenResponse,this.operationType=n.operationType}static async _fromIdTokenResponse(n,s,l,c=!1){const f=await xt._fromIdTokenResponse(n,l,c),h=vf(l);return new Tr({user:f,providerId:h,_tokenResponse:l,operationType:s})}static async _forOperation(n,s,l){await n._updateTokensIfNecessary(l,!0);const c=vf(l);return new Tr({user:n,providerId:c,_tokenResponse:l,operationType:s})}}function vf(i){return i.providerId?i.providerId:"phoneNumber"in i?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ks extends Bt{constructor(n,s,l,c){super(s.code,s.message),this.operationType=l,this.user=c,Object.setPrototypeOf(this,Ks.prototype),this.customData={appName:n.name,tenantId:n.tenantId??void 0,_serverResponse:s.customData._serverResponse,operationType:l}}static _fromErrorAndOperation(n,s,l,c){return new Ks(n,s,l,c)}}function Ah(i,n,s,l){return(n==="reauthenticate"?s._getReauthenticationResolver(i):s._getIdTokenResponse(i)).catch(f=>{throw f.code==="auth/multi-factor-auth-required"?Ks._fromErrorAndOperation(i,f,n,l):f})}async function M0(i,n,s=!1){const l=await vi(i,n._linkToIdToken(i.auth,await i.getIdToken()),s);return Tr._forOperation(i,"link",l)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function L0(i,n,s=!1){const{auth:l}=i;if(Ot(l.app))return Promise.reject(Vn(l));const c="reauthenticate";try{const f=await vi(i,Ah(l,c,n,i),s);K(f.idToken,l,"internal-error");const h=jl(f.idToken);K(h,l,"internal-error");const{sub:v}=h;return K(i.uid===v,l,"user-mismatch"),Tr._forOperation(i,c,f)}catch(f){throw(f==null?void 0:f.code)==="auth/user-not-found"&&Ft(l,"user-mismatch"),f}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function D0(i,n,s=!1){if(Ot(i.app))return Promise.reject(Vn(i));const l="signIn",c=await Ah(i,l,n),f=await Tr._fromIdTokenResponse(i,l,c);return s||await i._updateCurrentUser(f.user),f}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function O0(i,n){return vt(i).setPersistence(n)}function j0(i,n,s,l){return vt(i).onIdTokenChanged(n,s,l)}function z0(i,n,s){return vt(i).beforeAuthStateChanged(n,s)}function b0(i,n,s,l){return vt(i).onAuthStateChanged(n,s,l)}function U0(i){return vt(i).signOut()}const qs="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mh{constructor(n,s){this.storageRetriever=n,this.type=s}_isAvailable(){try{return this.storage?(this.storage.setItem(qs,"1"),this.storage.removeItem(qs),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(n,s){return this.storage.setItem(n,JSON.stringify(s)),Promise.resolve()}_get(n){const s=this.storage.getItem(n);return Promise.resolve(s?JSON.parse(s):null)}_remove(n){return this.storage.removeItem(n),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const F0=1e3,B0=10;class Lh extends Mh{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(n,s)=>this.onStorageEvent(n,s),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=xh(),this._shouldAllowMigration=!0}forAllChangedKeys(n){for(const s of Object.keys(this.listeners)){const l=this.storage.getItem(s),c=this.localCache[s];l!==c&&n(s,c,l)}}onStorageEvent(n,s=!1){if(!n.key){this.forAllChangedKeys((h,v,w)=>{this.notifyListeners(h,w)});return}const l=n.key;s?this.detachListener():this.stopPolling();const c=()=>{const h=this.storage.getItem(l);!s&&this.localCache[l]===h||this.notifyListeners(l,h)},f=this.storage.getItem(l);g0()&&f!==n.newValue&&n.newValue!==n.oldValue?setTimeout(c,B0):c()}notifyListeners(n,s){this.localCache[n]=s;const l=this.listeners[n];if(l)for(const c of Array.from(l))c(s&&JSON.parse(s))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((n,s,l)=>{this.onStorageEvent(new StorageEvent("storage",{key:n,oldValue:s,newValue:l}),!0)})},F0)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(n,s){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[n]||(this.listeners[n]=new Set,this.localCache[n]=this.storage.getItem(n)),this.listeners[n].add(s)}_removeListener(n,s){this.listeners[n]&&(this.listeners[n].delete(s),this.listeners[n].size===0&&delete this.listeners[n]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(n,s){await super._set(n,s),this.localCache[n]=JSON.stringify(s)}async _get(n){const s=await super._get(n);return this.localCache[n]=JSON.stringify(s),s}async _remove(n){await super._remove(n),delete this.localCache[n]}}Lh.type="LOCAL";const Dh=Lh;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Oh extends Mh{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(n,s){}_removeListener(n,s){}}Oh.type="SESSION";const jh=Oh;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $0(i){return Promise.all(i.map(async n=>{try{return{fulfilled:!0,value:await n}}catch(s){return{fulfilled:!1,reason:s}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class eo{constructor(n){this.eventTarget=n,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(n){const s=this.receivers.find(c=>c.isListeningto(n));if(s)return s;const l=new eo(n);return this.receivers.push(l),l}isListeningto(n){return this.eventTarget===n}async handleEvent(n){const s=n,{eventId:l,eventType:c,data:f}=s.data,h=this.handlersMap[c];if(!(h!=null&&h.size))return;s.ports[0].postMessage({status:"ack",eventId:l,eventType:c});const v=Array.from(h).map(async I=>I(s.origin,f)),w=await $0(v);s.ports[0].postMessage({status:"done",eventId:l,eventType:c,response:w})}_subscribe(n,s){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[n]||(this.handlersMap[n]=new Set),this.handlersMap[n].add(s)}_unsubscribe(n,s){this.handlersMap[n]&&s&&this.handlersMap[n].delete(s),(!s||this.handlersMap[n].size===0)&&delete this.handlersMap[n],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}eo.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Fl(i="",n=10){let s="";for(let l=0;l<n;l++)s+=Math.floor(Math.random()*10);return i+s}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class V0{constructor(n){this.target=n,this.handlers=new Set}removeMessageHandler(n){n.messageChannel&&(n.messageChannel.port1.removeEventListener("message",n.onMessage),n.messageChannel.port1.close()),this.handlers.delete(n)}async _send(n,s,l=50){const c=typeof MessageChannel<"u"?new MessageChannel:null;if(!c)throw new Error("connection_unavailable");let f,h;return new Promise((v,w)=>{const I=Fl("",20);c.port1.start();const A=setTimeout(()=>{w(new Error("unsupported_event"))},l);h={messageChannel:c,onMessage(M){const T=M;if(T.data.eventId===I)switch(T.data.status){case"ack":clearTimeout(A),f=setTimeout(()=>{w(new Error("timeout"))},3e3);break;case"done":clearTimeout(f),v(T.data.response);break;default:clearTimeout(A),clearTimeout(f),w(new Error("invalid_response"));break}}},this.handlers.add(h),c.port1.addEventListener("message",h.onMessage),this.target.postMessage({eventType:n,eventId:I,data:s},[c.port2])}).finally(()=>{h&&this.removeMessageHandler(h)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function zt(){return window}function H0(i){zt().location.href=i}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function zh(){return typeof zt().WorkerGlobalScope<"u"&&typeof zt().importScripts=="function"}async function W0(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function G0(){var i;return((i=navigator==null?void 0:navigator.serviceWorker)==null?void 0:i.controller)||null}function K0(){return zh()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bh="firebaseLocalStorageDb",q0=1,Qs="firebaseLocalStorage",Uh="fbase_key",Q0=800,Y0=3,wf=800,to=2500,gi="DB_TIMEOUT";class Ii{constructor(n){this.request=n}toPromise(n=to){return new Promise((s,l)=>{let c=!1;const f=setTimeout(()=>{var h;if(!c){c=!0;try{(h=this.request.transaction)==null||h.abort()}catch{}l(new Error(gi))}},n);this.request.addEventListener("success",()=>{c||(c=!0,clearTimeout(f),s(this.request.result))}),this.request.addEventListener("error",()=>{c||(c=!0,clearTimeout(f),l(this.request.error))})})}}function no(i,n){return i.transaction([Qs],n?"readwrite":"readonly").objectStore(Qs)}function J0(){const i=indexedDB.deleteDatabase(bh);return new Ii(i).toPromise()}function Fh(){const i=indexedDB.open(bh,q0);return new Promise((n,s)=>{let l=!1;const c=setTimeout(()=>{l||(l=!0,s(new Error(gi)))},to);i.addEventListener("error",()=>{l||(l=!0,clearTimeout(c),s(i.error))}),i.addEventListener("upgradeneeded",()=>{const f=i.result;try{f.createObjectStore(Qs,{keyPath:Uh})}catch(h){l||(l=!0,clearTimeout(c),s(h))}}),i.addEventListener("success",async()=>{const f=i.result;if(l){f.close();return}if(clearTimeout(c),f.objectStoreNames.contains(Qs))l=!0,n(f);else{f.close();try{await J0();const h=await Fh();l=!0,n(h)}catch(h){l||(l=!0,s(h))}}})})}async function _f(i,n,s,l=to){const c=no(i,!0).put({[Uh]:n,value:s});return new Ii(c).toPromise(l)}async function X0(i,n){const s=no(i,!1).get(n),l=await new Ii(s).toPromise();return l===void 0?null:l.value}function kf(i,n,s=to){const l=no(i,!0).delete(n);return new Ii(l).toPromise(s)}class Bh{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this._lastProbeTimedOut=!1,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(n=>n.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;const n=Fh();return this.dbPromise=n,n.catch(()=>{this.dbPromise===n&&(this.dbPromise=null)}),n}async _withRetries(n){let s=0;for(;;){let l,c=null;try{const f=this._openDb();return c=this.dbPromise,l=await f,await n(l)}catch(f){if(l)l.close(),c&&this.dbPromise===c&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===c){const v=this.dbPromise;this.dbPromise=null;try{(await v).close()}catch{}}if(f instanceof Error&&f.message===gi||s++>Y0)throw f}}}async initializeServiceWorkerMessaging(){return zh()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=eo._getInstance(K0()),this.receiver._subscribe("keyChanged",async(n,s)=>({keyProcessed:(await this._poll()).includes(s.key)})),this.receiver._subscribe("ping",async(n,s)=>["keyChanged"])}async initializeSender(){var s,l;if(this.activeServiceWorker=await W0(),!this.activeServiceWorker)return;this.sender=new V0(this.activeServiceWorker);const n=await this.sender._send("ping",{},800);n&&(s=n[0])!=null&&s.fulfilled&&(l=n[0])!=null&&l.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(n){if(!(!this.sender||!this.activeServiceWorker||G0()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:n},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){this._lastProbeTimedOut=!1;try{return indexedDB?(await this._withRetries(async n=>{await _f(n,qs,"1",wf),await kf(n,qs,wf)}),!0):!1}catch(n){this._lastProbeTimedOut=n instanceof Error&&n.message===gi}return!1}async _withPendingWrite(n){this.pendingWrites++;try{await n()}finally{this.pendingWrites--}}async _set(n,s){return this._withPendingWrite(async()=>(await this._withRetries(l=>_f(l,n,s)),this.localCache[n]=s,this.notifyServiceWorker(n)))}async _get(n){try{const s=await this._withRetries(l=>X0(l,n));return this.localCache[n]=s,s}catch(s){if(s instanceof Error&&s.message===gi&&this.localCache[n]!=null)return this.localCache[n];throw s}}async _remove(n){return this._withPendingWrite(async()=>(await this._withRetries(s=>kf(s,n)),delete this.localCache[n],this.notifyServiceWorker(n)))}async _poll(){if(this.isClosing)return[];try{const n=await this._withRetries(c=>{const f=no(c,!1).getAll();return new Ii(f).toPromise()});if(this.isClosing)return[];if(!n)return[];if(this.pendingWrites!==0)return[];const s=[],l=new Set;if(n.length!==0)for(const{fbase_key:c,value:f}of n)l.add(c),JSON.stringify(this.localCache[c])!==JSON.stringify(f)&&(this.notifyListeners(c,f),s.push(c));for(const c of Object.keys(this.localCache))this.localCache[c]&&!l.has(c)&&(this.notifyListeners(c,null),s.push(c));return s}catch(n){return this.isClosing||bs(`Firebase Auth cross-tab polling failed with error: ${n}`),[]}}notifyListeners(n,s){this.localCache[n]=s;const l=this.listeners[n];if(l)for(const c of Array.from(l))c(s)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Q0)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(n,s){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[n]||(this.listeners[n]=new Set,n in this.localCache||this._get(n).catch(()=>{})),this.listeners[n].add(s)}_removeListener(n,s){this.listeners[n]&&(this.listeners[n].delete(s),this.listeners[n].size===0&&delete this.listeners[n]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}Bh.type="LOCAL";const Z0=Bh;new Si(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $h(i,n){return n?Zt(n):(K(i._popupRedirectResolver,i,"argument-error"),i._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bl extends Rh{constructor(n){super("custom","custom"),this.params=n}_getIdTokenResponse(n){return Sr(n,this._buildIdpRequest())}_linkToIdToken(n,s){return Sr(n,this._buildIdpRequest(s))}_getReauthenticationResolver(n){return Sr(n,this._buildIdpRequest())}_buildIdpRequest(n){const s={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return n&&(s.idToken=n),s}}function e1(i){return D0(i.auth,new Bl(i),i.bypassAuthState)}function t1(i){const{auth:n,user:s}=i;return K(s,n,"internal-error"),L0(s,new Bl(i),i.bypassAuthState)}async function n1(i){const{auth:n,user:s}=i;return K(s,n,"internal-error"),M0(s,new Bl(i),i.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vh{constructor(n,s,l,c,f=!1){this.auth=n,this.resolver=l,this.user=c,this.bypassAuthState=f,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(s)?s:[s]}execute(){return new Promise(async(n,s)=>{this.pendingPromise={resolve:n,reject:s};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(l){this.pendingPromise&&this.reject(l)}})}async onAuthEvent(n){if(!this.pendingPromise)return;const{urlResponse:s,sessionId:l,postBody:c,tenantId:f,error:h,type:v}=n;if(h){this.reject(h);return}const w={auth:this.auth,requestUri:s,sessionId:l,tenantId:f||void 0,postBody:c||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(v)(w))}catch(I){this.reject(I)}}onError(n){this.reject(n)}getIdpTask(n){switch(n){case"signInViaPopup":case"signInViaRedirect":return e1;case"linkViaPopup":case"linkViaRedirect":return n1;case"reauthViaPopup":case"reauthViaRedirect":return t1;default:Ft(this.auth,"internal-error")}}resolve(n){tn(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(n),this.unregisterAndCleanUp()}reject(n){tn(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(n),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const r1=new Si(2e3,1e4);async function i1(i,n,s){if(Ot(i.app))return Promise.reject(Pt(i,"operation-not-supported-in-this-environment"));const l=Zs(i);Zv(i,n,Ul);const c=$h(l,s);return new Bn(l,"signInViaPopup",n,c).executeNotNull()}class Bn extends Vh{constructor(n,s,l,c,f){super(n,s,c,f),this.provider=l,this.authWindow=null,this.pollId=null,Bn.currentPopupAction&&Bn.currentPopupAction.cancel(),Bn.currentPopupAction=this}async executeNotNull(){const n=await this.execute();return K(n,this.auth,"internal-error"),n}async onExecution(){tn(this.filter.length===1,"Popup operations only handle one event");const n=Fl();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],n),this.authWindow.associatedEvent=n,this.resolver._originValidation(this.auth).catch(s=>{this.reject(s)}),this.resolver._isIframeWebStorageSupported(this.auth,s=>{s||this.reject(Pt(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var n;return((n=this.authWindow)==null?void 0:n.associatedEvent)||null}cancel(){this.reject(Pt(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,Bn.currentPopupAction=null}pollUserCancellation(){const n=()=>{var s,l;if((l=(s=this.authWindow)==null?void 0:s.window)!=null&&l.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(Pt(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(n,r1.get())};n()}}Bn.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const s1="pendingRedirect",Bs=new Map;class o1 extends Vh{constructor(n,s,l=!1){super(n,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],s,void 0,l),this.eventId=null}async execute(){let n=Bs.get(this.auth._key());if(!n){try{const l=await a1(this.resolver,this.auth)?await super.execute():null;n=()=>Promise.resolve(l)}catch(s){n=()=>Promise.reject(s)}Bs.set(this.auth._key(),n)}return this.bypassAuthState||Bs.set(this.auth._key(),()=>Promise.resolve(null)),n()}async onAuthEvent(n){if(n.type==="signInViaRedirect")return super.onAuthEvent(n);if(n.type==="unknown"){this.resolve(null);return}if(n.eventId){const s=await this.auth._redirectUserForId(n.eventId);if(s)return this.user=s,super.onAuthEvent(n);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function a1(i,n){const s=c1(n),l=u1(i);if(!await l._isAvailable())return!1;const c=await l._get(s)==="true";return await l._remove(s),c}function l1(i,n){Bs.set(i._key(),n)}function u1(i){return Zt(i._redirectPersistence)}function c1(i){return Fs(s1,i.config.apiKey,i.name)}async function d1(i,n,s=!1){if(Ot(i.app))return Promise.reject(Vn(i));const l=Zs(i),c=$h(l,n),h=await new o1(l,c,s).execute();return h&&!s&&(delete h.user._redirectEventId,await l._persistUserIfCurrent(h.user),await l._setRedirectUser(null,n)),h}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const f1=600*1e3;class h1{constructor(n){this.auth=n,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(n){this.consumers.add(n),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,n)&&(this.sendToConsumer(this.queuedRedirectEvent,n),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(n){this.consumers.delete(n)}onEvent(n){if(this.hasEventBeenHandled(n))return!1;let s=!1;return this.consumers.forEach(l=>{this.isEventForConsumer(n,l)&&(s=!0,this.sendToConsumer(n,l),this.saveEventToCache(n))}),this.hasHandledPotentialRedirect||!p1(n)||(this.hasHandledPotentialRedirect=!0,s||(this.queuedRedirectEvent=n,s=!0)),s}sendToConsumer(n,s){var l;if(n.error&&!Hh(n)){const c=((l=n.error.code)==null?void 0:l.split("auth/")[1])||"internal-error";s.onError(Pt(this.auth,c))}else s.onAuthEvent(n)}isEventForConsumer(n,s){const l=s.eventId===null||!!n.eventId&&n.eventId===s.eventId;return s.filter.includes(n.type)&&l}hasEventBeenHandled(n){return Date.now()-this.lastProcessedEventTime>=f1&&this.cachedEventUids.clear(),this.cachedEventUids.has(Sf(n))}saveEventToCache(n){this.cachedEventUids.add(Sf(n)),this.lastProcessedEventTime=Date.now()}}function Sf(i){return[i.type,i.eventId,i.sessionId,i.tenantId].filter(n=>n).join("-")}function Hh({type:i,error:n}){return i==="unknown"&&(n==null?void 0:n.code)==="auth/no-auth-event"}function p1(i){switch(i.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return Hh(i);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function m1(i,n={}){return xr(i,"GET","/v1/projects",n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const g1=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,y1=/^https?/;async function v1(i){if(i.config.emulator)return;const{authorizedDomains:n}=await m1(i);for(const s of n)try{if(w1(s))return}catch{}Ft(i,"unauthorized-domain")}function w1(i){const n=Il(),{protocol:s,hostname:l}=new URL(n);if(i.startsWith("chrome-extension://")){const h=new URL(i);return h.hostname===""&&l===""?s==="chrome-extension:"&&i.replace("chrome-extension://","")===n.replace("chrome-extension://",""):s==="chrome-extension:"&&h.hostname===l}if(!y1.test(s))return!1;if(g1.test(i))return l===i;const c=i.replace(/\./g,"\\.");return new RegExp("^(.+\\."+c+"|"+c+")$","i").test(l)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _1=new Si(3e4,6e4);function Ef(){const i=zt().___jsl;if(i!=null&&i.H){for(const n of Object.keys(i.H))if(i.H[n].r=i.H[n].r||[],i.H[n].L=i.H[n].L||[],i.H[n].r=[...i.H[n].L],i.CP)for(let s=0;s<i.CP.length;s++)i.CP[s]=null}}function k1(i){return new Promise((n,s)=>{var c,f,h;function l(){Ef(),gapi.load("gapi.iframes",{callback:()=>{n(gapi.iframes.getContext())},ontimeout:()=>{Ef(),s(Pt(i,"network-request-failed"))},timeout:_1.get()})}if((f=(c=zt().gapi)==null?void 0:c.iframes)!=null&&f.Iframe)n(gapi.iframes.getContext());else if((h=zt().gapi)!=null&&h.load)l();else{const v=T0("iframefcb");return zt()[v]=()=>{gapi.load?l():s(Pt(i,"network-request-failed"))},E0(`${I0()}?onload=${v}`).catch(w=>s(w))}}).catch(n=>{throw $s=null,n})}let $s=null;function S1(i){return $s=$s||k1(i),$s}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const E1=new Si(5e3,15e3),I1="__/auth/iframe",T1="emulator/auth/iframe",C1={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},x1=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function P1(i){const n=i.config;K(n.authDomain,i,"auth-domain-config-required");const s=n.emulator?Dl(n,T1):`https://${i.config.authDomain}/${I1}`,l={apiKey:n.apiKey,appName:i.name,v:ki},c=x1.get(i.config.apiHost);c&&(l.eid=c);const f=i._getFrameworks();return f.length&&(l.fw=f.join(",")),`${s}?${_i(l).slice(1)}`}async function N1(i){const n=await S1(i),s=zt().gapi;return K(s,i,"internal-error"),n.open({where:document.body,url:P1(i),messageHandlersFilter:s.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:C1,dontclear:!0},l=>new Promise(async(c,f)=>{await l.restyle({setHideOnLeave:!1});const h=Pt(i,"network-request-failed"),v=zt().setTimeout(()=>{f(h)},E1.get());function w(){zt().clearTimeout(v),c(l)}l.ping(w).then(w,()=>{f(h)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const R1={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},A1=500,M1=600,L1="_blank",D1="http://localhost";class If{constructor(n){this.window=n,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function O1(i,n,s,l=A1,c=M1){const f=Math.max((window.screen.availHeight-c)/2,0).toString(),h=Math.max((window.screen.availWidth-l)/2,0).toString();let v="";const w={...R1,width:l.toString(),height:c.toString(),top:f,left:h},I=He().toLowerCase();s&&(v=Sh(I)?L1:s),_h(I)&&(n=n||D1,w.scrollbars="yes");const A=Object.entries(w).reduce((T,[q,ae])=>`${T}${q}=${ae},`,"");if(m0(I)&&v!=="_self")return j1(n||"",v),new If(null);const M=window.open(n||"",v,A);K(M,i,"popup-blocked");try{M.focus()}catch{}return new If(M)}function j1(i,n){const s=document.createElement("a");s.href=i,s.target=n;const l=document.createEvent("MouseEvent");l.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),s.dispatchEvent(l)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const z1="__/auth/handler",b1="emulator/auth/handler",U1=encodeURIComponent("fac");async function Tf(i,n,s,l,c,f){K(i.config.authDomain,i,"auth-domain-config-required"),K(i.config.apiKey,i,"invalid-api-key");const h={apiKey:i.config.apiKey,appName:i.name,authType:s,redirectUrl:l,v:ki,eventId:c};if(n instanceof Ul){n.setDefaultLanguage(i.languageCode),h.providerId=n.providerId||"",Ay(n.getCustomParameters())||(h.customParameters=JSON.stringify(n.getCustomParameters()));for(const[A,M]of Object.entries({}))h[A]=M}if(n instanceof Ei){const A=n.getScopes().filter(M=>M!=="");A.length>0&&(h.scopes=A.join(","))}i.tenantId&&(h.tid=i.tenantId);const v=h;for(const A of Object.keys(v))v[A]===void 0&&delete v[A];const w=await i._getAppCheckToken(),I=w?`#${U1}=${encodeURIComponent(w)}`:"";return`${F1(i)}?${_i(v).slice(1)}${I}`}function F1({config:i}){return i.emulator?Dl(i,b1):`https://${i.authDomain}/${z1}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const dl="webStorageSupport";class B1{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=jh,this._completeRedirectFn=d1,this._overrideRedirectResult=l1}async _openPopup(n,s,l,c){var h;tn((h=this.eventManagers[n._key()])==null?void 0:h.manager,"_initialize() not called before _openPopup()");const f=await Tf(n,s,l,Il(),c);return O1(n,f,Fl())}async _openRedirect(n,s,l,c){await this._originValidation(n);const f=await Tf(n,s,l,Il(),c);return H0(f),new Promise(()=>{})}_initialize(n){const s=n._key();if(this.eventManagers[s]){const{manager:c,promise:f}=this.eventManagers[s];return c?Promise.resolve(c):(tn(f,"If manager is not set, promise should be"),f)}const l=this.initAndGetManager(n);return this.eventManagers[s]={promise:l},l.catch(()=>{delete this.eventManagers[s]}),l}async initAndGetManager(n){const s=await N1(n),l=new h1(n);return s.register("authEvent",c=>(K(c==null?void 0:c.authEvent,n,"invalid-auth-event"),{status:l.onEvent(c.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[n._key()]={manager:l},this.iframes[n._key()]=s,l}_isIframeWebStorageSupported(n,s){this.iframes[n._key()].send(dl,{type:dl},c=>{var h;const f=(h=c==null?void 0:c[0])==null?void 0:h[dl];f!==void 0&&s(!!f),Ft(n,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(n){const s=n._key();return this.originValidationPromises[s]||(this.originValidationPromises[s]=v1(n)),this.originValidationPromises[s]}get _shouldInitProactively(){return xh()||kh()||zl()}}const $1=B1;var Cf="@firebase/auth",xf="1.13.11";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class V1{constructor(n){this.auth=n,this.internalListeners=new Map}getUid(){var n;return this.assertAuthConfigured(),((n=this.auth.currentUser)==null?void 0:n.uid)||null}async getToken(n){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(n)}:null}addAuthTokenListener(n){if(this.assertAuthConfigured(),this.internalListeners.has(n))return;const s=this.auth.onIdTokenChanged(l=>{n((l==null?void 0:l.stsTokenManager.accessToken)||null)});this.internalListeners.set(n,s),this.updateProactiveRefresh()}removeAuthTokenListener(n){this.assertAuthConfigured();const s=this.internalListeners.get(n);s&&(this.internalListeners.delete(n),s(),this.updateProactiveRefresh())}assertAuthConfigured(){K(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function H1(i){switch(i){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function W1(i){en(new bt("auth",(n,{options:s})=>{const l=n.getProvider("app").getImmediate(),c=n.getProvider("heartbeat"),f=n.getProvider("app-check-internal"),{apiKey:h,authDomain:v}=l.options;K(h&&!h.includes(":"),"invalid-api-key",{appName:l.name});const w={apiKey:h,authDomain:v,clientPlatform:i,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Ph(i)},I=new k0(l,c,f,w);return x0(I,s),I},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((n,s,l)=>{n.getProvider("auth-internal").initialize()})),en(new bt("auth-internal",n=>{const s=Zs(n.getProvider("auth").getImmediate());return(l=>new V1(l))(s)},"PRIVATE").setInstantiationMode("EXPLICIT")),jt(Cf,xf,H1(i)),jt(Cf,xf,"esm2020")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function G1(){var i;return((i=document.getElementsByTagName("head"))==null?void 0:i[0])??document}function K1(i){return new Promise((n,s)=>{const l=document.createElement("script");try{dh(l,i)}catch(c){s(c);return}l.onload=n,l.onerror=c=>{const f=Pt("internal-error");f.customData=c,s(f)},l.type="text/javascript",l.charset="UTF-8",G1().appendChild(l)})}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const q1=300,Q1=Xf("authIdTokenMaxAge")||q1;let Pf=null;const Y1=i=>async n=>{const s=n&&await n.getIdTokenResult(),l=s&&(new Date().getTime()-Date.parse(s.issuedAtTime))/1e3;if(l&&l>Q1)return;const c=s==null?void 0:s.token;Pf!==c&&(Pf=c,await fetch(i,{method:c?"POST":"DELETE",headers:c?{Authorization:`Bearer ${c}`}:{}}))};function J1(i=oh()){const n=Cr(i,"auth");if(n.isInitialized())return n.getImmediate();const s=C0(i,{popupRedirectResolver:$1,persistence:[Z0,Dh,jh]}),l=Xf("authTokenSyncURL");if(l&&typeof isSecureContext=="boolean"&&isSecureContext){const f=new URL(l,location.origin);if(location.origin===f.origin){const h=Y1(f.toString());z0(s,h,()=>h(s.currentUser)),j0(s,v=>h(v))}}const c=Sy("auth");return c&&P0(s,`http://${c}`),s}S0({loadJS:K1,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});W1("Browser");const Wh="@firebase/installations",$l="0.6.24";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gh=1e4,Kh=`w:${$l}`,qh="FIS_v2",X1="https://firebaseinstallations.googleapis.com/v1",Z1=3600*1e3,ew="installations",tw="Installations";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const nw={"missing-app-config-values":'Missing App configuration value: "{$valueName}"',"not-registered":"Firebase Installation is not registered.","installation-not-found":"Firebase Installation not found.","request-failed":'{$requestName} request failed with error "{$serverCode} {$serverStatus}: {$serverMessage}"',"app-offline":"Could not process request. Application offline.","delete-pending-registration":"Can't delete installation while there is a pending registration request."},Kn=new Qn(ew,tw,nw);function Qh(i){return i instanceof Bt&&i.code.includes("request-failed")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Yh({projectId:i}){return`${X1}/projects/${i}/installations`}function Jh(i){return{token:i.token,requestStatus:2,expiresIn:iw(i.expiresIn),creationTime:Date.now()}}async function Xh(i,n){const l=(await n.json()).error;return Kn.create("request-failed",{requestName:i,serverCode:l.code,serverMessage:l.message,serverStatus:l.status})}function Zh({apiKey:i}){return new Headers({"Content-Type":"application/json",Accept:"application/json","x-goog-api-key":i})}function rw(i,{refreshToken:n}){const s=Zh(i);return s.append("Authorization",sw(n)),s}async function ep(i){const n=await i();return n.status>=500&&n.status<600?i():n}function iw(i){return Number(i.replace("s","000"))}function sw(i){return`${qh} ${i}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ow({appConfig:i,heartbeatServiceProvider:n},{fid:s}){const l=Yh(i),c=Zh(i),f=n.getImmediate({optional:!0});if(f){const I=await f.getHeartbeatsHeader();I&&c.append("x-firebase-client",I)}const h={fid:s,authVersion:qh,appId:i.appId,sdkVersion:Kh},v={method:"POST",headers:c,body:JSON.stringify(h)},w=await ep(()=>fetch(l,v));if(w.ok){const I=await w.json();return{fid:I.fid||s,registrationStatus:2,refreshToken:I.refreshToken,authToken:Jh(I.authToken)}}else throw await Xh("Create Installation",w)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function tp(i){return new Promise(n=>{setTimeout(n,i)})}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function aw(i){return btoa(String.fromCharCode(...i)).replace(/\+/g,"-").replace(/\//g,"_")}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const lw=/^[cdef][\w-]{21}$/,Cl="";function uw(){try{const i=new Uint8Array(17);(self.crypto||self.msCrypto).getRandomValues(i),i[0]=112+i[0]%16;const s=cw(i);return lw.test(s)?s:Cl}catch{return Cl}}function cw(i){return aw(i).substr(0,22)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ro(i){return`${i.appName}!${i.appId}`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const np=new Map;function rp(i,n){const s=ro(i);ip(s,n),dw(s,n)}function ip(i,n){const s=np.get(i);if(s)for(const l of s)l(n)}function dw(i,n){const s=fw();s&&s.postMessage({key:i,fid:n}),hw()}let $n=null;function fw(){return!$n&&"BroadcastChannel"in self&&($n=new BroadcastChannel("[Firebase] FID Change"),$n.onmessage=i=>{ip(i.data.key,i.data.fid)}),$n}function hw(){np.size===0&&$n&&($n.close(),$n=null)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const pw="firebase-installations-database",mw=1,qn="firebase-installations-store";let fl=null;function Vl(){return fl||(fl=ih(pw,mw,{upgrade:(i,n)=>{switch(n){case 0:i.createObjectStore(qn)}}})),fl}async function Ys(i,n){const s=ro(i),c=(await Vl()).transaction(qn,"readwrite"),f=c.objectStore(qn),h=await f.get(s);return await f.put(n,s),await c.done,(!h||h.fid!==n.fid)&&rp(i,n.fid),n}async function sp(i){const n=ro(i),l=(await Vl()).transaction(qn,"readwrite");await l.objectStore(qn).delete(n),await l.done}async function io(i,n){const s=ro(i),c=(await Vl()).transaction(qn,"readwrite"),f=c.objectStore(qn),h=await f.get(s),v=n(h);return v===void 0?await f.delete(s):await f.put(v,s),await c.done,v&&(!h||h.fid!==v.fid)&&rp(i,v.fid),v}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Hl(i){let n;const s=await io(i.appConfig,l=>{const c=gw(l),f=yw(i,c);return n=f.registrationPromise,f.installationEntry});return s.fid===Cl?{installationEntry:await n}:{installationEntry:s,registrationPromise:n}}function gw(i){const n=i||{fid:uw(),registrationStatus:0};return op(n)}function yw(i,n){if(n.registrationStatus===0){if(!navigator.onLine){const c=Promise.reject(Kn.create("app-offline"));return{installationEntry:n,registrationPromise:c}}const s={fid:n.fid,registrationStatus:1,registrationTime:Date.now()},l=vw(i,s);return{installationEntry:s,registrationPromise:l}}else return n.registrationStatus===1?{installationEntry:n,registrationPromise:ww(i)}:{installationEntry:n}}async function vw(i,n){try{const s=await ow(i,n);return Ys(i.appConfig,s)}catch(s){throw Qh(s)&&s.customData.serverCode===409?await sp(i.appConfig):await Ys(i.appConfig,{fid:n.fid,registrationStatus:0}),s}}async function ww(i){let n=await Nf(i.appConfig);for(;n.registrationStatus===1;)await tp(100),n=await Nf(i.appConfig);if(n.registrationStatus===0){const{installationEntry:s,registrationPromise:l}=await Hl(i);return l||s}return n}function Nf(i){return io(i,n=>{if(!n)throw Kn.create("installation-not-found");return op(n)})}function op(i){return _w(i)?{fid:i.fid,registrationStatus:0}:i}function _w(i){return i.registrationStatus===1&&i.registrationTime+Gh<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function kw({appConfig:i,heartbeatServiceProvider:n},s){const l=Sw(i,s),c=rw(i,s),f=n.getImmediate({optional:!0});if(f){const I=await f.getHeartbeatsHeader();I&&c.append("x-firebase-client",I)}const h={installation:{sdkVersion:Kh,appId:i.appId}},v={method:"POST",headers:c,body:JSON.stringify(h)},w=await ep(()=>fetch(l,v));if(w.ok){const I=await w.json();return Jh(I)}else throw await Xh("Generate Auth Token",w)}function Sw(i,{fid:n}){return`${Yh(i)}/${n}/authTokens:generate`}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Wl(i,n=!1){let s;const l=await io(i.appConfig,f=>{if(!ap(f))throw Kn.create("not-registered");const h=f.authToken;if(!n&&Tw(h))return f;if(h.requestStatus===1)return s=Ew(i,n),f;{if(!navigator.onLine)throw Kn.create("app-offline");const v=xw(f);return s=Iw(i,v),v}});return s?await s:l.authToken}async function Ew(i,n){let s=await Rf(i.appConfig);for(;s.authToken.requestStatus===1;)await tp(100),s=await Rf(i.appConfig);const l=s.authToken;return l.requestStatus===0?Wl(i,n):l}function Rf(i){return io(i,n=>{if(!ap(n))throw Kn.create("not-registered");const s=n.authToken;return Pw(s)?{...n,authToken:{requestStatus:0}}:n})}async function Iw(i,n){try{const s=await kw(i,n),l={...n,authToken:s};return await Ys(i.appConfig,l),s}catch(s){if(Qh(s)&&(s.customData.serverCode===401||s.customData.serverCode===404))await sp(i.appConfig);else{const l={...n,authToken:{requestStatus:0}};await Ys(i.appConfig,l)}throw s}}function ap(i){return i!==void 0&&i.registrationStatus===2}function Tw(i){return i.requestStatus===2&&!Cw(i)}function Cw(i){const n=Date.now();return n<i.creationTime||i.creationTime+i.expiresIn<n+Z1}function xw(i){const n={requestStatus:1,requestTime:Date.now()};return{...i,authToken:n}}function Pw(i){return i.requestStatus===1&&i.requestTime+Gh<Date.now()}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Nw(i){const n=i,{installationEntry:s,registrationPromise:l}=await Hl(n);return l?l.catch(console.error):Wl(n).catch(console.error),s.fid}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Rw(i,n=!1){const s=i;return await Aw(s),(await Wl(s,n)).token}async function Aw(i){const{registrationPromise:n}=await Hl(i);n&&await n}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Mw(i){if(!i||!i.options)throw hl("App Configuration");if(!i.name)throw hl("App Name");const n=["projectId","apiKey","appId"];for(const s of n)if(!i.options[s])throw hl(s);return{appName:i.name,projectId:i.options.projectId,apiKey:i.options.apiKey,appId:i.options.appId}}function hl(i){return Kn.create("missing-app-config-values",{valueName:i})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const lp="installations",Lw="installations-internal",Dw=i=>{const n=i.getProvider("app").getImmediate(),s=Mw(n),l=Cr(n,"heartbeat");return{app:n,appConfig:s,heartbeatServiceProvider:l,_delete:()=>Promise.resolve()}},Ow=i=>{const n=i.getProvider("app").getImmediate(),s=Cr(n,lp).getImmediate();return{getId:()=>Nw(s),getToken:c=>Rw(s,c)}};function jw(){en(new bt(lp,Dw,"PUBLIC")),en(new bt(Lw,Ow,"PRIVATE"))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */jw();jt(Wh,$l);jt(Wh,$l,"esm2020");/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Js="analytics",zw="firebase_id",bw="origin",Uw=60*1e3,Fw="https://firebase.googleapis.com/v1alpha/projects/-/apps/{app-id}/webConfig",up="https://www.googletagmanager.com/gtag/js";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const et=new Al("@firebase/analytics");/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cp(i){return Promise.all(i.map(n=>n.catch(s=>s)))}function Bw(i,n){const s=document.createElement("script");dh(s,`${up}?l=${i}&id=${n}`),s.async=!0,document.head.appendChild(s)}function $w(i){let n=[];return Array.isArray(window[i])?n=window[i]:window[i]=n,n}async function Vw(i,n,s,l,c,f){const h=l[c];try{if(h)await n[h];else{const w=(await cp(s)).find(I=>I.measurementId===c);w&&await n[w.appId]}}catch(v){et.error(v)}i("config",c,f)}async function Hw(i,n,s,l,c){try{let f=[];if(c&&c.send_to){let h=c.send_to;Array.isArray(h)||(h=[h]);const v=await cp(s);for(const w of h){const I=v.find(M=>M.measurementId===w),A=I&&n[I.appId];if(A)f.push(A);else{f=[];break}}}f.length===0&&(f=Object.values(n)),await Promise.all(f),i("event",l,c||{})}catch(f){et.error(f)}}function Ww(i,n,s,l){async function c(f,...h){try{if(f==="event"){const[v,w]=h;await Hw(i,n,s,v,w)}else if(f==="config"){const[v,w]=h;await Vw(i,n,s,l,v,w)}else if(f==="consent"){const[v,w]=h;i("consent",v,w)}else if(f==="get"){const[v,w,I]=h;i("get",v,w,I)}else if(f==="set"){const[v]=h;i("set",v)}else i(f,...h)}catch(v){et.error(v)}}return c}function Gw(i,n,s,l,c){let f=function(...h){window[l].push(arguments)};return window[c]&&typeof window[c]=="function"&&(f=window[c]),window[c]=Ww(f,i,n,s),{gtagCore:f,wrappedGtag:window[c]}}function Kw(i){const n=window.document.getElementsByTagName("script");for(const s of Object.values(n))if(s.src&&s.src.includes(up)&&s.src.includes(i))return s;return null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qw={"already-exists":"A Firebase Analytics instance with the appId {$id}  already exists. Only one Firebase Analytics instance can be created for each appId.","already-initialized":"initializeAnalytics() cannot be called again with different options than those it was initially called with. It can be called again with the same options to return the existing instance, or getAnalytics() can be used to get a reference to the already-initialized instance.","already-initialized-settings":"Firebase Analytics has already been initialized.settings() must be called before initializing any Analytics instanceor it will have no effect.","interop-component-reg-failed":"Firebase Analytics Interop Component failed to instantiate: {$reason}","invalid-analytics-context":"Firebase Analytics is not supported in this environment. Wrap initialization of analytics in analytics.isSupported() to prevent initialization in unsupported environments. Details: {$errorInfo}","indexeddb-unavailable":"IndexedDB unavailable or restricted in this environment. Wrap initialization of analytics in analytics.isSupported() to prevent initialization in unsupported environments. Details: {$errorInfo}","fetch-throttle":"The config fetch request timed out while in an exponential backoff state. Unix timestamp in milliseconds when fetch request throttling ends: {$throttleEndTimeMillis}.","config-fetch-failed":"Dynamic config fetch failed: [{$httpStatus}] {$responseMessage}","no-api-key":'The "apiKey" field is empty in the local Firebase config. Firebase Analytics requires this field tocontain a valid API key.',"no-app-id":'The "appId" field is empty in the local Firebase config. Firebase Analytics requires this field tocontain a valid app ID.',"no-client-id":'The "client_id" field is empty.'},yt=new Qn("analytics","Analytics",qw);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qw=30,Yw=1e3;class Jw{constructor(n={},s=Yw){this.throttleMetadata=n,this.intervalMillis=s}getThrottleMetadata(n){return this.throttleMetadata[n]}setThrottleMetadata(n,s){this.throttleMetadata[n]=s}deleteThrottleMetadata(n){delete this.throttleMetadata[n]}}const dp=new Jw;function Xw(i){return new Headers({Accept:"application/json","x-goog-api-key":i})}async function Zw(i){var h;const{appId:n,apiKey:s}=i,l={method:"GET",headers:Xw(s)},c=Fw.replace("{app-id}",n),f=await fetch(c,l);if(f.status!==200&&f.status!==304){let v="";try{const w=await f.json();(h=w.error)!=null&&h.message&&(v=w.error.message)}catch{}throw yt.create("config-fetch-failed",{httpStatus:f.status,responseMessage:v})}return f.json()}async function e_(i,n=dp,s){const{appId:l,apiKey:c,measurementId:f}=i.options;if(!l)throw yt.create("no-app-id");if(!c){if(f)return{measurementId:f,appId:l};throw yt.create("no-api-key")}const h=n.getThrottleMetadata(l)||{backoffCount:0,throttleEndTimeMillis:Date.now()},v=new r_;return setTimeout(async()=>{v.abort()},Uw),fp({appId:l,apiKey:c,measurementId:f},h,v,n)}async function fp(i,{throttleEndTimeMillis:n,backoffCount:s},l,c=dp){var v;const{appId:f,measurementId:h}=i;try{await t_(l,n)}catch(w){if(h)return et.warn(`Timed out fetching this Firebase app's measurement ID from the server. Falling back to the measurement ID ${h} provided in the "measurementId" field in the local Firebase config. [${w==null?void 0:w.message}]`),{appId:f,measurementId:h};throw w}try{const w=await Zw(i);return c.deleteThrottleMetadata(f),w}catch(w){const I=w;if(!n_(I)){if(c.deleteThrottleMetadata(f),h)return et.warn(`Failed to fetch this Firebase app's measurement ID from the server. Falling back to the measurement ID ${h} provided in the "measurementId" field in the local Firebase config. [${I==null?void 0:I.message}]`),{appId:f,measurementId:h};throw w}const A=Number((v=I==null?void 0:I.customData)==null?void 0:v.httpStatus)===503?tf(s,c.intervalMillis,Qw):tf(s,c.intervalMillis),M={throttleEndTimeMillis:Date.now()+A,backoffCount:s+1};return c.setThrottleMetadata(f,M),et.debug(`Calling attemptFetch again in ${A} millis`),fp(i,M,l,c)}}function t_(i,n){return new Promise((s,l)=>{const c=Math.max(n-Date.now(),0),f=setTimeout(s,c);i.addEventListener(()=>{clearTimeout(f),l(yt.create("fetch-throttle",{throttleEndTimeMillis:n}))})})}function n_(i){if(!(i instanceof Bt)||!i.customData)return!1;const n=Number(i.customData.httpStatus);return n===429||n===500||n===503||n===504}class r_{constructor(){this.listeners=[]}addEventListener(n){this.listeners.push(n)}abort(){this.listeners.forEach(n=>n())}}async function i_(i,n,s,l,c){if(c&&c.global){i("event",s,l);return}else{const f=await n,h={...l,send_to:f};i("event",s,h)}}async function s_(i,n,s,l){if(l&&l.global){const c={};for(const f of Object.keys(s))c[`user_properties.${f}`]=s[f];return i("set",c),Promise.resolve()}else{const c=await n;i("config",c,{update:!0,user_properties:s})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function o_(){if(eh())try{await th()}catch(i){return et.warn(yt.create("indexeddb-unavailable",{errorInfo:i==null?void 0:i.toString()}).message),!1}else return et.warn(yt.create("indexeddb-unavailable",{errorInfo:"IndexedDB is not available in this environment."}).message),!1;return!0}async function a_(i,n,s,l,c,f,h){const v=e_(i);v.then(T=>{s[T.measurementId]=T.appId,i.options.measurementId&&T.measurementId!==i.options.measurementId&&et.warn(`The measurement ID in the local Firebase config (${i.options.measurementId}) does not match the measurement ID fetched from the server (${T.measurementId}). To ensure analytics events are always sent to the correct Analytics property, update the measurement ID field in the local config or remove it from the local config.`)}).catch(T=>et.error(T)),n.push(v);const w=o_().then(T=>{if(T)return l.getId()}),[I,A]=await Promise.all([v,w]);Kw(f)||Bw(f,I.measurementId),c("js",new Date);const M=(h==null?void 0:h.config)??{};return M[bw]="firebase",M.update=!0,A!=null&&(M[zw]=A),c("config",I.measurementId,M),I.measurementId}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class l_{constructor(n){this.app=n}_delete(){return delete Er[this.app.options.appId],Promise.resolve()}}let Er={},Af=[];const Mf={};let pl="dataLayer",u_="gtag",Lf,Gl,Df=!1;function c_(){const i=[];if(Zf()&&i.push("This is a browser extension environment."),Py()||i.push("Cookies are not available."),i.length>0){const n=i.map((l,c)=>`(${c+1}) ${l}`).join(" "),s=yt.create("invalid-analytics-context",{errorInfo:n});et.warn(s.message)}}function d_(i,n,s){c_();const l=i.options.appId;if(!l)throw yt.create("no-app-id");if(!i.options.apiKey)if(i.options.measurementId)et.warn(`The "apiKey" field is empty in the local Firebase config. This is needed to fetch the latest measurement ID for this Firebase app. Falling back to the measurement ID ${i.options.measurementId} provided in the "measurementId" field in the local Firebase config.`);else throw yt.create("no-api-key");if(Er[l]!=null)throw yt.create("already-exists",{id:l});if(!Df){$w(pl);const{wrappedGtag:f,gtagCore:h}=Gw(Er,Af,Mf,pl,u_);Gl=f,Lf=h,Df=!0}return Er[l]=a_(i,Af,Mf,n,Lf,pl,s),new l_(i)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function f_(i=oh()){i=vt(i);const n=Cr(i,Js);return n.isInitialized()?n.getImmediate():h_(i)}function h_(i,n={}){const s=Cr(i,Js);if(s.isInitialized()){const c=s.getImmediate();if(Wn(n,s.getOptions()))return c;throw yt.create("already-initialized")}return s.initialize({options:n})}function p_(i,n,s){i=vt(i),s_(Gl,Er[i.app.options.appId],n,s).catch(l=>et.error(l))}function m_(i,n,s,l){i=vt(i),i_(Gl,Er[i.app.options.appId],n,s,l).catch(c=>et.error(c))}const Of="@firebase/analytics",jf="0.10.26";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function g_(){en(new bt(Js,(n,{options:s})=>{const l=n.getProvider("app").getImmediate(),c=n.getProvider("installations-internal").getImmediate();return d_(l,c,s)},"PUBLIC")),en(new bt("analytics-internal",i,"PRIVATE")),jt(Of,jf),jt(Of,jf,"esm2020");function i(n){try{const s=n.getProvider(Js).getImmediate();return{logEvent:(l,c,f)=>m_(s,l,c,f),setUserProperties:(l,c)=>p_(s,l,c)}}catch(s){throw yt.create("interop-component-reg-failed",{reason:s})}}}g_();const hp={apiKey:"AIzaSyCOJTYD1aqp2phB0ZqAosJl5und6lGcFoY",authDomain:"nexhigh-linux.firebaseapp.com",projectId:"nexhigh-linux",storageBucket:"nexhigh-linux.firebasestorage.app",messagingSenderId:"930521293017",appId:"1:930521293017:web:95f556e095df58679c5ec8",measurementId:"G-57RP95FHDS"};for(const[i,n]of Object.entries(hp))if(typeof n!="string"||n.trim().length===0||n.startsWith("YOUR_"))throw new Error(`Firebase configuration is incomplete: ${i}`);const pp=sh(hp),wi=J1(pp),y_=new Yt;try{const i=f_(pp);i&&typeof i.catch=="function"&&i.catch(()=>{})}catch{}function Kl(i){return i?{uid:i.uid,email:i.email,displayName:i.displayName,photoURL:i.photoURL}:null}async function v_(i){return await O0(wi,Dh),b0(wi,n=>i(Kl(n)))}function w_(i){const n=(i==null?void 0:i.code)??"",s=i instanceof Error?i.message:String(i);switch(n){case"auth/popup-blocked":return new Error("The Google sign-in window was blocked. Allow pop-ups for SysPilot and try again.");case"auth/popup-closed-by-user":return new Error("Sign-in was closed before it finished. Press Continue with Google again.");case"auth/unauthorized-domain":return new Error("This app origin is not approved in Firebase. Add localhost and tauri.localhost to Firebase Authorized domains.");case"auth/network-request-failed":return new Error("Could not reach Google. Check your internet connection and try again.");case"auth/operation-not-allowed":return new Error("Google sign-in is not enabled for this Firebase project. Enable it in Firebase Authentication.");case"auth/account-exists-with-different-credential":return new Error("An account already exists with a different sign-in method for this email.");default:return new Error(s||"Google sign-in failed. Please try again.")}}async function __(){try{const i=await i1(wi,y_),n=Kl(i.user);if(!n)throw new Error("Google did not return a valid account.");return n}catch(i){throw w_(i)}}async function sk(){await U0(wi)}function ok(){return Kl(wi.currentUser)}const ml="syspilot.auth.attempts",gl="syspilot.auth.lockedUntil",zf=3;function k_({onSignedIn:i}){const[n,s]=O.useState(!1),[l,c]=O.useState(null),[f,h]=O.useState(()=>Number(sessionStorage.getItem(ml)??"0")),[v,w]=O.useState(()=>Number(sessionStorage.getItem(gl)??"0")),[I,A]=O.useState(Date.now()),M=O.useRef(!0);O.useEffect(()=>{M.current=!0;const Q=window.setInterval(()=>A(Date.now()),1e3);return()=>{M.current=!1,window.clearInterval(Q)}},[]);const T=Math.max(0,Math.ceil((v-I)/1e3)),q=T>0,ae=async()=>{if(!(n||q)){s(!0),c(null);try{const Q=await __();sessionStorage.removeItem(ml),sessionStorage.removeItem(gl),h(0),w(0),i(Q)}catch(Q){const ne=f+1;if(h(ne),sessionStorage.setItem(ml,String(ne)),ne>=zf){const Pe=Math.min(30*Math.pow(2,ne-zf),300),De=Date.now()+Pe*1e3;w(De),sessionStorage.setItem(gl,String(De)),c(`Too many failed attempts. Sign-in is paused for ${Pe} seconds.`)}else c(Q instanceof Error?Q.message:String(Q))}finally{M.current&&s(!1)}}};return p.jsxs("div",{className:"signin-screen",children:[p.jsxs("div",{className:"signin-card",children:[p.jsx("div",{className:"signin-mark",children:p.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 64 64",width:"72",height:"72",role:"img","aria-label":"SysPilot mark",children:[p.jsx("defs",{children:p.jsx("path",{id:"gate-band",d:"M32 8 L43 15 L35 29 L24 22 Z",fill:"#22C55E"})}),p.jsx("path",{d:"M32 2 L59 17 V47 L32 62 L5 47 V17 Z",fill:"#000000",stroke:"#22C55E",strokeWidth:"2"}),p.jsx("use",{href:"#gate-band"}),p.jsx("use",{href:"#gate-band",transform:"rotate(60 32 32)"}),p.jsx("use",{href:"#gate-band",transform:"rotate(120 32 32)"}),p.jsx("use",{href:"#gate-band",transform:"rotate(180 32 32)"}),p.jsx("use",{href:"#gate-band",transform:"rotate(240 32 32)"}),p.jsx("use",{href:"#gate-band",transform:"rotate(300 32 32)"}),p.jsx("circle",{cx:"32",cy:"32",r:"4.5",fill:"#000000"})]})}),p.jsx("div",{className:"kpi-label",style:{marginTop:"var(--space-5)"},children:"SysPilot · System Control Center"}),p.jsx("h1",{className:"signin-title",children:"Sign in to continue"}),p.jsx("p",{className:"signin-text",children:"This workspace is protected. Sign in with your Google account to unlock the control center, your settings and the local database on this device."}),p.jsxs("div",{className:"signin-points",children:[p.jsxs("div",{children:[p.jsx(Gf,{size:15})," Your session is verified by Google."]}),p.jsxs("div",{children:[p.jsx(Hg,{size:15})," Local-first — no data is sent to a SysPilot server."]}),p.jsxs("div",{children:[p.jsx(Pg,{size:15})," Nothing else can be opened until sign-in succeeds."]}),p.jsxs("div",{children:[p.jsx(Og,{size:15})," Repeated failed attempts are paused automatically."]})]}),p.jsx("button",{className:"btn primary signin-button",onClick:ae,disabled:n||q,children:q?`Paused — try again in ${T}s`:n?"Opening Google sign-in…":"Continue with Google"}),l&&p.jsx("div",{className:"notice warning",style:{marginTop:"var(--space-4)"},children:l}),f>0&&!q&&p.jsxs("div",{className:"kpi-sub",style:{marginTop:8},children:[f," failed attempt(s) this session"]}),p.jsx("div",{className:"kpi-sub",style:{marginTop:"var(--space-5)",textAlign:"center"},children:"By continuing you agree that SysPilot can store a local profile containing your name and email."})]}),p.jsx("div",{className:"signin-foot",children:"SysPilot · Local-first operating system management"})]})}function S_(i,n=[]){const[s,l]=O.useState(null),[c,f]=O.useState(null),[h,v]=O.useState(!0),w=O.useRef(i);w.current=i;const I=O.useCallback(async()=>{v(!0),f(null);try{l(await w.current())}catch(A){f(A instanceof Error?A.message:String(A))}finally{v(!1)}},[]);return O.useEffect(()=>{I()},n),{data:s,error:c,loading:h,reload:I,setData:l}}function E_({onClose:i}){const n=S_(()=>mt.getNotifications(50),[]);O.useEffect(()=>{const h=v=>{v.key==="Escape"&&i()};return window.addEventListener("keydown",h),()=>window.removeEventListener("keydown",h)},[i]);const s=async h=>{await mt.markNotificationRead(h),await n.reload()},l=async()=>{await mt.clearNotifications(),await n.reload()},c=async()=>{await mt.refreshNotifications(),await n.reload()},f=(n.data??[]).filter(h=>!h.read).length;return p.jsxs("div",{className:"notifications-panel",role:"dialog","aria-label":"Notifications",children:[p.jsxs("div",{className:"notifications-head",children:[p.jsxs("div",{children:[p.jsx("strong",{children:"Notifications"}),p.jsxs("span",{className:"kpi-sub",children:[f," unread"]})]}),p.jsx("button",{className:"icon-btn",onClick:i,"aria-label":"Close notifications",children:p.jsx(Pl,{size:14})})]}),p.jsxs("div",{className:"toolbar",style:{marginBottom:0},children:[p.jsxs("button",{className:"btn sm",onClick:c,children:[p.jsx(Vf,{size:12})," Check now"]}),p.jsxs("button",{className:"btn sm ghost",onClick:l,disabled:(n.data??[]).length===0,children:[p.jsx(Mg,{size:12})," Clear all"]})]}),p.jsx("div",{className:"notifications-list",children:n.loading?p.jsx(yl,{}):n.error?p.jsx(fy,{message:n.error,onRetry:n.reload}):(n.data??[]).length===0?p.jsx(dy,{message:"No notifications. We'll tell you when something needs attention."}):(n.data??[]).map(h=>p.jsxs("div",{className:`notification ${h.read?"":"unread"}`,children:[p.jsxs("div",{className:"notification-top",children:[p.jsx(cy,{tone:h.kind==="warning"?"warning":h.kind==="danger"?"danger":h.kind==="success"?"success":"info",children:h.kind}),p.jsx("span",{className:"kpi-sub",children:new Date(h.createdAt).toLocaleString()})]}),p.jsx("strong",{children:h.title}),p.jsx("div",{className:"kpi-sub",style:{whiteSpace:"normal"},children:h.body}),!h.read&&p.jsx("button",{className:"btn sm ghost",onClick:()=>s(h.id),children:"Mark as read"})]},h.id))}),p.jsxs("div",{className:"kpi-sub",style:{padding:"8px 12px"},children:[p.jsx($f,{size:11})," Generated locally from this device. Nothing is sent anywhere."]})]})}function I_({onClose:i,onNavigate:n,onTheme:s,onPause:l}){const[c,f]=O.useState(""),[h,v]=O.useState(0),w=O.useRef(null);O.useEffect(()=>{var T;(T=w.current)==null||T.focus()},[]);const A=O.useMemo(()=>[...pi.map(T=>({id:`nav-${T.id}`,label:T.label,hint:"Open module",run:()=>n(T.id)})),{id:"theme",label:"Toggle light / dark theme",hint:"Appearance",run:s},{id:"pause",label:"Pause or resume monitoring",hint:"Monitoring",run:l},{id:"refresh",label:"Refresh system information",hint:"System",run:()=>mt.getSystemInformation().then(()=>{})},{id:"notifications",label:"Open notifications",hint:"System",run:()=>window.dispatchEvent(new CustomEvent("syspilot:notifications"))}],[n,s,l]).filter(T=>`${T.label} ${T.hint}`.toLowerCase().includes(c.toLowerCase()));O.useEffect(()=>{v(0)},[c]);const M=async T=>{await T.run(),i()};return p.jsx("div",{className:"palette-backdrop",onMouseDown:T=>{T.target===T.currentTarget&&i()},children:p.jsxs("div",{className:"palette",role:"dialog","aria-label":"Command palette",children:[p.jsxs("div",{className:"palette-input",children:[p.jsx(jg,{size:15}),p.jsx("input",{ref:w,type:"text",placeholder:"Type a command or module…","aria-label":"Command palette search",value:c,onChange:T=>f(T.target.value),onKeyDown:T=>{T.key==="ArrowDown"&&(T.preventDefault(),v(q=>Math.min(q+1,A.length-1))),T.key==="ArrowUp"&&(T.preventDefault(),v(q=>Math.max(q-1,0))),T.key==="Enter"&&A[h]&&(T.preventDefault(),M(A[h])),T.key==="Escape"&&i()}}),p.jsx("button",{className:"icon-btn",onClick:i,"aria-label":"Close",children:p.jsx(Pl,{size:14})})]}),p.jsx("div",{className:"palette-list",children:A.length===0?p.jsx("div",{className:"empty",children:"No matching commands."}):A.map((T,q)=>p.jsxs("button",{className:`palette-item ${q===h?"active":""}`,onClick:()=>void M(T),onMouseEnter:()=>v(q),children:[p.jsx(Hf,{size:13}),p.jsx("span",{children:T.label}),p.jsx("span",{className:"kpi-sub",children:T.hint}),q===h&&p.jsx(zg,{size:12})]},T.id))}),p.jsx("div",{className:"kpi-sub",style:{padding:"8px 12px"},children:"↑↓ navigate · Enter run · Esc close"})]})})}const bf=O.lazy(()=>_e(()=>import("./CommandCenter-Cn02U6GP.js"),__vite__mapDeps([0,1,2,3]))),T_=O.lazy(()=>_e(()=>import("./Health-TVBaM6Kq.js"),__vite__mapDeps([4,1,5,6,7]))),C_=O.lazy(()=>_e(()=>import("./Timeline-D0NlBkl_.js"),__vite__mapDeps([8,6,7]))),x_=O.lazy(()=>_e(()=>import("./Snapshots-CMOpwOdN.js"),__vite__mapDeps([9,10]))),P_=O.lazy(()=>_e(()=>import("./Guide-CwMAdM2T.js"),__vite__mapDeps([11,1,12,6]))),N_=O.lazy(()=>_e(()=>import("./Cleaner-DAUEmOJj.js"),__vite__mapDeps([13,14]))),R_=O.lazy(()=>_e(()=>import("./Digest-CTS8GeYi.js"),__vite__mapDeps([15,16]))),A_=O.lazy(()=>_e(()=>import("./Advisor-CYfFzk9X.js"),__vite__mapDeps([17,10,6]))),M_=O.lazy(()=>_e(()=>import("./Budgets-DtkpGhux.js"),__vite__mapDeps([18,6]))),L_=O.lazy(()=>_e(()=>import("./Processes-BPcK3Z44.js"),[])),D_=O.lazy(()=>_e(()=>import("./Startup-33V5HwXH.js"),[])),O_=O.lazy(()=>_e(()=>import("./Services-RM1bWqT1.js"),__vite__mapDeps([19,14]))),j_=O.lazy(()=>_e(()=>import("./Applications-oSl6Z6lV.js"),[])),z_=O.lazy(()=>_e(()=>import("./Storage-MfVlLuuX.js"),__vite__mapDeps([20,14]))),b_=O.lazy(()=>_e(()=>import("./Hardware-BMARCHaI.js"),[])),U_=O.lazy(()=>_e(()=>import("./Network-p2nmk0Pi.js"),[])),F_=O.lazy(()=>_e(()=>import("./Updates-KXCRv_Ji.js"),[])),B_=O.lazy(()=>_e(()=>import("./Security-C-P6qyD8.js"),__vite__mapDeps([21,16,12]))),$_=O.lazy(()=>_e(()=>import("./Privacy-CdvG-brF.js"),__vite__mapDeps([22,5,10]))),V_=O.lazy(()=>_e(()=>import("./Diagnostics-_prWpmj3.js"),__vite__mapDeps([23,2,3]))),H_=O.lazy(()=>_e(()=>import("./Automation-DXdLj7gp.js"),[])),W_=O.lazy(()=>_e(()=>import("./Settings-DJYZ9MRb.js"),__vite__mapDeps([24,2,5]))),G_=O.lazy(()=>_e(()=>import("./Account-DEX8Cdi3.js"),__vite__mapDeps([25,5]))),Uf="0.1.0";function K_(){var Nt;const[i,n]=O.useState("command"),[s,l]=O.useState(null),[c,f]=O.useState(null),[h,v]=O.useState(""),[w,I]=O.useState(null),[A,M]=O.useState(void 0),[T,q]=O.useState(null),[ae,Q]=O.useState(!1),[ne,Pe]=O.useState(!1),[De,tt]=O.useState([]);O.useEffect(()=>{let $=!0,Y;return v_(J=>{$&&M(J)}).then(J=>{Y=J}).catch(J=>{$&&q(J instanceof Error?J.message:String(J))}),()=>{$=!1,Y==null||Y()}},[]),O.useEffect(()=>{let $=!0;return Promise.all([mt.getSettings(),mt.getSystemInformation()]).then(([Y,J])=>{$&&(l(Y),f(J))}).catch(Y=>{$&&I(Y instanceof Error?Y.message:String(Y))}),()=>{$=!1}},[]),O.useEffect(()=>{const $=Y=>n(Y.detail);return window.addEventListener("syspilot:navigate",$),()=>window.removeEventListener("syspilot:navigate",$)},[]);const Ee=O.useCallback($=>{var J;const Y=$.theme==="system"?(J=window.matchMedia)!=null&&J.call(window,"(prefers-color-scheme: light)").matches?"light":"dark":$.theme;document.documentElement.setAttribute("data-theme",Y),document.documentElement.setAttribute("data-contrast",$.highContrast?"high":"normal")},[]);if(O.useEffect(()=>{s&&Ee(s)},[s,Ee]),O.useEffect(()=>{const $=J=>{(J.ctrlKey||J.metaKey)&&J.key.toLowerCase()==="k"&&(J.preventDefault(),Pe(Ge=>!Ge)),J.key==="?"&&!(J.target instanceof HTMLInputElement)&&!(J.target instanceof HTMLTextAreaElement)&&(J.preventDefault(),n("guide"))},Y=()=>Q(!0);return window.addEventListener("keydown",$),window.addEventListener("syspilot:notifications",Y),()=>{window.removeEventListener("keydown",$),window.removeEventListener("syspilot:notifications",Y)}},[]),O.useEffect(()=>{if(!A)return;let $=!0;const Y=async()=>{try{await mt.refreshNotifications();const Ge=await mt.getNotifications(50);$&&tt(Ge)}catch{}};Y();const J=window.setInterval(Y,6e4);return()=>{$=!1,window.clearInterval(J)}},[A]),A===void 0)return T?p.jsx("div",{className:"app-shell",children:p.jsx("div",{className:"main",children:p.jsxs("div",{className:"error-state",role:"alert",children:[p.jsx("h2",{children:"Sign-in could not start"}),p.jsx("p",{children:T}),p.jsx("p",{className:"kpi-sub",children:"Check your internet connection and the Firebase configuration, then restart SysPilot."})]})})}):p.jsxs("div",{className:"signin-screen",children:[p.jsx("div",{className:"spinner"}),p.jsx("div",{className:"kpi-sub",children:"Checking your session…"})]});if(A===null)return p.jsx(k_,{onSignedIn:M});if(w)return p.jsx("div",{className:"app-shell",children:p.jsx("div",{className:"main",children:p.jsxs("div",{className:"error-state",role:"alert",children:[p.jsx("h2",{children:"Unable to start SysPilot"}),p.jsx("p",{children:w}),p.jsxs("p",{className:"kpi-sub",children:["This is a desktop application. Launch it with ",p.jsx("code",{children:"npm run tauri dev"})," so the Rust command layer is available."]})]})})});if(!s)return p.jsx("div",{className:"app-shell",children:p.jsx("div",{className:"main",children:p.jsx(yl,{label:"Initializing SysPilot…"})})});const nt=((Nt=pi.find($=>$.id===i))==null?void 0:Nt.label)??"Command Center",Ce={globalSearch:h},Oe=$=>{const Y={...s,...$};l(Y),mt.updateSettings(Y).catch(J=>console.error("Failed to save settings",J))},We=()=>{switch(i){case"command":return p.jsx(bf,{refreshIntervalMs:s.refreshIntervalMs,paused:s.monitoringPaused,onRefreshChange:$=>Oe({refreshIntervalMs:$})});case"health":return p.jsx(T_,{});case"digest":return p.jsx(R_,{});case"advisor":return p.jsx(A_,{});case"budgets":return p.jsx(M_,{});case"timeline":return p.jsx(C_,{});case"snapshots":return p.jsx(x_,{});case"guide":return p.jsx(P_,{});case"cleaner":return p.jsx(N_,{});case"processes":return p.jsx(L_,{...Ce});case"startup":return p.jsx(D_,{...Ce});case"services":return p.jsx(O_,{...Ce});case"applications":return p.jsx(j_,{...Ce});case"storage":return p.jsx(z_,{});case"hardware":return p.jsx(b_,{});case"network":return p.jsx(U_,{});case"updates":return p.jsx(F_,{});case"security":return p.jsx(B_,{});case"privacy":return p.jsx($_,{});case"diagnostics":return p.jsx(V_,{});case"automation":return p.jsx(H_,{});case"account":return p.jsx(G_,{});case"settings":return p.jsx(W_,{version:Uf,onSettingsChanged:$=>{l($),Ee($)}});default:return p.jsx(bf,{refreshIntervalMs:s.refreshIntervalMs,paused:s.monitoringPaused,onRefreshChange:$=>Oe({refreshIntervalMs:$})})}},wt=()=>{var J;const $=s.theme==="system"?(J=window.matchMedia)!=null&&J.call(window,"(prefers-color-scheme: light)").matches?"light":"dark":s.theme,Y={...s,theme:$==="dark"?"light":"dark"};l(Y),Ee(Y),mt.updateSettings(Y)},lt=()=>{const $={...s,monitoringPaused:!s.monitoringPaused};l($),mt.updateSettings($)};return p.jsxs("div",{className:"app-shell",children:[p.jsx(iy,{active:i,onSelect:n,version:Uf}),p.jsxs("div",{className:"main",children:[p.jsx(sy,{title:nt,system:c,settings:s,globalSearch:h,onGlobalSearch:v,onToggleTheme:wt,onTogglePause:lt,onToggleNotifications:()=>Q($=>!$),unread:De.filter($=>!$.read).length}),p.jsx("main",{className:"workspace",children:p.jsx(O.Suspense,{fallback:p.jsx(yl,{label:"Loading module..."}),children:We()})}),ae&&p.jsx(E_,{onClose:()=>Q(!1)}),ne&&p.jsx(I_,{onClose:()=>Pe(!1),onNavigate:$=>n($),onTheme:wt,onPause:lt})]})]})}kg.createRoot(document.getElementById("root")).render(p.jsx(pg.StrictMode,{children:p.jsx(K_,{})}));export{xg as A,Rg as B,q_ as C,tk as D,fy as E,Xd as F,sk as G,Fg as H,Q_ as K,yl as L,nk as P,Vf as R,X_ as S,ey as T,Pl as X,mt as a,hy as b,rk as c,Y_ as d,Gf as e,ik as f,Hf as g,dy as h,ee as i,p as j,Ag as k,Zg as l,Hg as m,Ug as n,cy as o,bg as p,Jg as q,O as r,Ng as s,Z_ as t,S_ as u,ek as v,Qg as w,J_ as x,Og as y,ok as z};
