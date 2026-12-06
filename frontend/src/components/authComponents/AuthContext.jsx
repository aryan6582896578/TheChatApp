import { createContext, useContext, useState } from 'react';
import { authApi } from '../../api/auth';

const AuthContext = createContext(null);

export function AuthCheck({children}){
    const[userData,setuserData]= useState(null);
    const[loading,setloading]=useState(true);

    async function verify(){
        try {
            const data = await authApi
        } catch (error) {
            
        }
    }
}