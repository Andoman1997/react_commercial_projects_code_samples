import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import contractsStore from "./contracts_store";
import tariffsStore from "./tariffs_store";

/**
 * Example: Using ContractsStore with reactive tariff pricing
 * 
 * This demonstrates:
 * - Automatic price recalculation when tariff or duration changes
 * - Reactive updates via MobX observer
 * - Integration with tariff store for pricing logic
 */
function ContractEditor({ contractId }: { contractId: string }) {
  useEffect(() => {
    contractsStore.fetchOneContract(contractId);
    tariffsStore.fetchOneTariff("tariff-123");
  }, [contractId]);

  const handleDurationChange = (startDate: number, endDate: number) => {
    contractsStore.getDiffTime(startDate, endDate);
    // Price will automatically recalculate via autorun
  };

  return (
    <div>
      <h2>Contract Details</h2>
      <p>Duration: {contractsStore.diff_date} days</p>
      <p>Daily Price: {contractsStore.contract.day_price}</p>
      <p>Total Price: {contractsStore.contract.contract_tariff}</p>
      
      <button onClick={() => handleDurationChange(Date.now(), Date.now() + 86400000 * 7)}>
        Set 7-day duration
      </button>
    </div>
  );
}

export default observer(ContractEditor);

