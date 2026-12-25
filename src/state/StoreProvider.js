import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';

import { todayKey } from '../domain/dates';
import { buildSampleData } from '../domain/sampleData';
import * as actions from './actions';
import { createEmptyData } from './migrations';
import { initialState, reducer } from './reducer';
import { clearData, loadData, saveData } from './storage';

const StateContext = createContext(initialState);
const ActionsContext = createContext(null);
const LoadContext = createContext({ loadError: null, startFresh: () => {} });

/**
 * Holds the app state in a reducer and keeps it in step with AsyncStorage:
 * the saved data is read once on start, and every later change to the transactions, the
 * budgets or the settings is written back. Data that cannot be read is never overwritten;
 * loadError is set instead and the user decides (see LoadErrorScreen).
 */
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    loadData().then((result) => {
      if (!isCurrent) {
        return;
      }
      if (result.ok) {
        dispatch(actions.hydrate(result.data));
      } else {
        setLoadError(result.reason);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const { isHydrated, transactions, budgets, settings } = state;
  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    saveData({ transactions, budgets, settings }).catch(() => {
      dispatch(actions.showNotice({ type: 'save-failed' }));
    });
  }, [isHydrated, transactions, budgets, settings]);

  const startFresh = useCallback(async () => {
    await clearData();
    setLoadError(null);
    dispatch(actions.hydrate(createEmptyData()));
  }, []);

  const boundActions = useMemo(
    () => ({
      addTransaction: (values) => dispatch(actions.addTransaction(values)),
      updateTransaction: (id, values) => dispatch(actions.updateTransaction(id, values)),
      deleteTransaction: (id) => dispatch(actions.deleteTransaction(id)),
      undoDelete: () => dispatch(actions.undoDelete()),
      setBudget: (categoryId, limitPaise) => dispatch(actions.setBudget(categoryId, limitPaise)),
      removeBudget: (categoryId) => dispatch(actions.removeBudget(categoryId)),
      changeSettings: (changes) => dispatch(actions.changeSettings(changes)),
      loadSampleData: () => dispatch(actions.loadSampleData(buildSampleData(todayKey()))),
      removeSampleData: () => dispatch(actions.removeSampleData()),
      eraseAllData: () => dispatch(actions.eraseAllData()),
      showNotice: (notice) => dispatch(actions.showNotice(notice)),
      dismissNotice: () => dispatch(actions.dismissNotice()),
    }),
    [],
  );

  const load = useMemo(() => ({ loadError, startFresh }), [loadError, startFresh]);

  return (
    <LoadContext.Provider value={load}>
      <ActionsContext.Provider value={boundActions}>
        <StateContext.Provider value={state}>{children}</StateContext.Provider>
      </ActionsContext.Provider>
    </LoadContext.Provider>
  );
}

/** The whole store state. Screens derive what they show from it with the selectors. */
export function useStore() {
  return useContext(StateContext);
}

/** The functions that change the store. Their identity never changes between renders. */
export function useStoreActions() {
  return useContext(ActionsContext);
}

/** { loadError, startFresh }: why the saved data could not be read, and the way out. */
export function useStoreLoad() {
  return useContext(LoadContext);
}
