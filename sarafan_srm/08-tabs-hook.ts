'use client';
import { useEffect, useState, useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

// hook for managing tabs with URL synchronization
// tab state is saved in URL parameters for sharing and back navigation

interface ButtonType {
  type: string;
}

interface NavigationButton {
  type: string;
  variant: 'text' | 'contained';
}

export const useTabs = (
  buttonTypes: ButtonType[]
): {
  buttons: NavigationButton[];
  navigateWithType: (type: string) => void;
  currentType: string;
  isPending: boolean;
} => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [currentType, setCurrentType] = useState<string>(buttonTypes[0]?.type);
  const [isPending, startTransition] = useTransition();

  // synchronize state with URL parameters
  useEffect(() => {
    const typeFromUrl = searchParams?.get('type');
    if (typeFromUrl && buttonTypes.some((btn) => btn.type === typeFromUrl)) {
      setCurrentType(typeFromUrl);
    }
  }, [searchParams, buttonTypes]);

  // switch tab and update URL
  const navigateWithType = (type: string) => {
    if (buttonTypes.some((btn) => btn.type === type) && type !== currentType) {
      // instant state update for quick response
      setCurrentType(type);
      
      // update URL without page reload
      const params = new URLSearchParams(searchParams?.toString());
      params.set('type', type);
      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      });
    }
  };

  // memoize buttons with correct style variants
  const buttons: NavigationButton[] = useMemo(() => 
    buttonTypes.map(({ type }) => ({
      type,
      variant:
        currentType === type ? 'contained' : ('text' as 'text' | 'contained'),
    })), [buttonTypes, currentType]
  );

  return { buttons, navigateWithType, currentType, isPending };
};
