import { PartyId, PartyInfo } from '../types/election';

export const PARTIES: Record<PartyId, PartyInfo> = {
  DPP: {
    id: 'DPP',
    name: '民主進步黨',
    shortName: '民進黨',
    color: '#16a34a', // green-600
    bgColor: 'bg-emerald-600',
    textColor: 'text-emerald-400',
    borderColor: 'border-emerald-500'
  },
  KMT: {
    id: 'KMT',
    name: '中國國民黨',
    shortName: '國民黨',
    color: '#2563eb', // blue-600
    bgColor: 'bg-blue-600',
    textColor: 'text-blue-400',
    borderColor: 'border-blue-500'
  },
  TPP: {
    id: 'TPP',
    name: '台灣民眾黨',
    shortName: '民眾黨',
    color: '#0d9488', // teal-600
    bgColor: 'bg-teal-600',
    textColor: 'text-teal-400',
    borderColor: 'border-teal-500'
  },
  NPP: {
    id: 'NPP',
    name: '時代力量',
    shortName: '時力',
    color: '#eab308',
    bgColor: 'bg-yellow-500',
    textColor: 'text-yellow-400',
    borderColor: 'border-yellow-500'
  },
  TSP: {
    id: 'TSP',
    name: '台灣基進',
    shortName: '基進',
    color: '#be123c',
    bgColor: 'bg-rose-700',
    textColor: 'text-rose-400',
    borderColor: 'border-rose-600'
  },
  IND: {
    id: 'IND',
    name: '無黨籍／其他',
    shortName: '無黨籍',
    color: '#64748b',
    bgColor: 'bg-slate-600',
    textColor: 'text-slate-300',
    borderColor: 'border-slate-500'
  }
};
