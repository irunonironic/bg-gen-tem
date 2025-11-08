import { create } from 'zustand';

interface BackgroundState{
    colorCount:number;
    colors: string[];
    setColorCount: (count: number) => void;
    setColor: (index:number, color: string) => void;
}

export const useBackgroundStore = create<BackgroundState>((set) => ({
    colorCount: 2,
   colors: ["#d7d6d6ff", "#0d0d0dff"],
   setColorCount: (count) =>
    set((state) => {
        const newColors = [...state.colors];
        while(newColors.length < count) newColors.push('#ffffff')
        return { colorCount: count, colors: newColors.slice(0,count)};
    }),
    setColor:(index,color) => 
        set((state) => {
            const updated = [...state.colors];
            updated[index]=color;
            return { colors: updated};
        }),
}));

export default useBackgroundStore;