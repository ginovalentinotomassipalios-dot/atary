import React,{useEffect,useState} from 'react';
import {View,Text} from 'react-native';
import {registerRootComponent} from 'expo';
import {prepareAtaryDatabase} from './ataryDatabase';
function Startup(){
 const [ViewComponent,setView]=useState(null),[error,setError]=useState('');
 useEffect(()=>{let live=true;prepareAtaryDatabase().then(()=>{const App=require('./App').default;if(live)setView(()=>App);}).catch(e=>{console.error(e);if(live)setError(String(e.message||e));});return()=>{live=false;};},[]);
 if(ViewComponent)return <ViewComponent/>;
 return <View style={{flex:1,alignItems:'center',justifyContent:'center',padding:20,backgroundColor:'#F7F3FC'}}><Text style={{color:'#65428b',fontSize:17}}>{error?'Atary no pudo abrir: '+error:'Abriendo Atary…'}</Text></View>;
}
registerRootComponent(Startup);