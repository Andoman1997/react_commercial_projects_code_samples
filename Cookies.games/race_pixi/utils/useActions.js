import { useMemo } from 'react';
import { bindActionCreators } from 'redux';
import { useDispatch } from 'react-redux';
import { actions as gameActions } from '../store/slices/gameSlice';

/**
 * Custom hook that binds Redux actions to dispatch, memoized for performance.
 * Prevents unnecessary re-renders by memoizing both the action creators and
 * the bound actions.
 */
const useActions = () => {
  const rootActions = useMemo(
    () => ({
      ...gameActions,
    }),
    [],
  );

  const dispatch = useDispatch();

  return useMemo(() => bindActionCreators(rootActions, dispatch), [dispatch, rootActions]);
};

export default useActions;

