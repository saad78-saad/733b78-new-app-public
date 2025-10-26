import { Button } from '@/components/ui/button';
import { MessageCircle, Calendar } from 'lucide-react';

export function HeroSectionTest() {
  console.log('🧪 HERO SECTION TEST RENDERING');

  return (
    <div 
      className="w-full h-screen bg-red-500 flex items-center justify-center text-white relative"
      style={{
        minHeight: '100vh',
        height: '100vh',
        display: 'flex !important',
        alignItems: 'center',
        justifyContent: 'center',
        visibility: 'visible !important',
        opacity: '1 !important',
        backgroundColor: 'red !important',
        zIndex: 1
      }}
    >
      <div className="text-center px-4 max-w-4xl mx-auto z-10">
        <h1 className="text-6xl font-bold mb-6">
          HERO SECTION TEST
        </h1>
        
        <p className="text-2xl mb-8">
          This should be visible on ALL screen sizes
        </p>
        
        <div className="bg-black p-4 rounded">
          <p>Screen Width: {typeof window !== 'undefined' ? window.innerWidth : 'Unknown'}</p>
          <p>Screen Height: {typeof window !== 'undefined' ? window.innerHeight : 'Unknown'}</p>
          <p>Is Desktop: {typeof window !== 'undefined' && window.innerWidth >= 768 ? 'YES' : 'NO'}</p>
        </div>
      </div>
      
      {/* Massive debug indicator */}
      <div className="absolute inset-0 border-8 border-yellow-400 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-yellow-400 text-black p-8 rounded-lg text-2xl font-bold">
        HERO SECTION IS HERE!
      </div>
    </div>
  );
}