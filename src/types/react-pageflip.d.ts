declare module 'react-pageflip' {
  import type { CSSProperties, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';

  export interface PageFlipEvent<T = unknown> {
    data: T;
    object: PageFlipInstance;
  }

  export interface PageFlipInstance {
    flipNext: (corner?: 'top' | 'bottom') => void;
    flipPrev: (corner?: 'top' | 'bottom') => void;
    flip: (page: number, corner?: 'top' | 'bottom') => void;
    turnToPage: (page: number) => void;
    getCurrentPageIndex: () => number;
    getPageCount: () => number;
    getOrientation: () => 'portrait' | 'landscape';
    getState: () => 'user_fold' | 'fold_corner' | 'flipping' | 'read';
    updateFromHtml: (items: HTMLElement[]) => void;
  }

  export interface FlipBookRef {
    pageFlip: () => PageFlipInstance | undefined;
  }

  export interface HTMLFlipBookProps {
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    swipeDistance?: number;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    startPage?: number;
    renderOnlyPageLengthChange?: boolean;
    className?: string;
    style?: CSSProperties;
    onFlip?: (e: PageFlipEvent<number>) => void;
    onChangeOrientation?: (e: PageFlipEvent<'portrait' | 'landscape'>) => void;
    onChangeState?: (e: PageFlipEvent<'user_fold' | 'fold_corner' | 'flipping' | 'read'>) => void;
    onInit?: (e: PageFlipEvent<{ page: number; mode: 'portrait' | 'landscape' }>) => void;
    onUpdate?: (e: PageFlipEvent<{ page: number; mode: 'portrait' | 'landscape' }>) => void;
    children: ReactNode;
  }

  const HTMLFlipBook: ForwardRefExoticComponent<HTMLFlipBookProps & RefAttributes<FlipBookRef>>;
  export default HTMLFlipBook;
}
