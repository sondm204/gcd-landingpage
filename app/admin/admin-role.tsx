"use client";
import {createContext,useContext} from 'react';
import type {AdminRole} from '@/lib/admin/roles';
export const AdminRoleContext=createContext<AdminRole|null>(null);
export function useAdminRole(){return useContext(AdminRoleContext);}
