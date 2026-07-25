import { useState, useRef, useCallback } from 'react';

interface UseOptimisticToggleOptions<TKey> {
  debounceMs?: number;
  onApiCall: (key: TKey, finalState: boolean) => Promise<void>;
  onRollback?: (key: TKey, previousState: boolean) => void;
}

export function useOptimisticToggle<TKey extends string | number>({
  debounceMs = 300,
  onApiCall,
  onRollback,
}: UseOptimisticToggleOptions<TKey>) {
  // Store optimistic states to reflect immediately in UI
  const [optimisticStates, setOptimisticStates] = useState<Map<TKey, boolean>>(new Map());
  
  // Track timers and original server states for each key
  const stateRef = useRef<{
    [key: string]: {
      timer: NodeJS.Timeout | null;
      originalState: boolean;
    };
  }>({});

  const toggle = useCallback((key: TKey, currentState: boolean) => {
    const keyStr = String(key);
    const newState = !currentState;
    
    // Update optimistic state
    setOptimisticStates((prev) => {
      const next = new Map(prev);
      next.set(key, newState);
      return next;
    });

    // Initialize ref for this key if it doesn't exist
    if (!stateRef.current[keyStr]) {
      stateRef.current[keyStr] = {
        timer: null,
        originalState: currentState,
      };
    } else {
      // If there's an existing timer, clear it
      if (stateRef.current[keyStr].timer) {
        clearTimeout(stateRef.current[keyStr].timer);
      }
    }

    // Set new debounce timer — always call API when timer fires.
    // Debouncing itself prevents spam; we must not skip based on originalState
    // because a previous API call may have changed server state in between.
    const timerId = setTimeout(async () => {
      const stateObj = stateRef.current[keyStr];
      if (!stateObj || stateObj.timer !== timerId) return;

      try {
        await onApiCall(key, newState);
        
        // On success, clean up our tracking only if we are still the active timer
        if (stateRef.current[keyStr]?.timer === timerId) {
          delete stateRef.current[keyStr];
          setOptimisticStates((prev) => {
            const next = new Map(prev);
            next.delete(key);
            return next;
          });
        }
      } catch (error) {
        // On failure, rollback only if we are still the active timer
        console.error(`Toggle failed for ${key}, rolling back.`, error);
        
        if (stateRef.current[keyStr]?.timer === timerId) {
          const { originalState } = stateObj;
          delete stateRef.current[keyStr];
          setOptimisticStates((prev) => {
            const next = new Map(prev);
            next.delete(key);
            return next;
          });
          
          if (onRollback) {
            onRollback(key, originalState);
          }
        }
      }
    }, debounceMs);
    
    stateRef.current[keyStr].timer = timerId;

    return newState;
  }, [debounceMs, onApiCall, onRollback]);

  const getOptimisticState = useCallback((key: TKey, serverState: boolean) => {
    if (optimisticStates.has(key)) {
      return optimisticStates.get(key)!;
    }
    return serverState;
  }, [optimisticStates]);

  const isPending = useCallback((key: TKey) => {
    return optimisticStates.has(key);
  }, [optimisticStates]);

  return { toggle, getOptimisticState, isPending };
}
