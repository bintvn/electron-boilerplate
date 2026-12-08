import WindowControls from './WindowControls';
import { build as packageBuild } from '../../../../package.json';
import image from '../icon.png';

const { productName } = packageBuild;

export default function TitleBar() {
  return (
    <header className="h-9 flex items-center justify-between bg-slate-950/50 backdrop-blur-md border-b border-white/10 select-none drag z-20">
      <div className="flex items-center gap-2.5 px-3.5 text-xs font-medium tracking-wide text-slate-200">
        <img src={image} alt={productName} className="w-4 h-4 object-contain" />
        <span>{productName}</span>
      </div>

      <WindowControls />
    </header>
  );
}
