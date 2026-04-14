import React, { useState, useEffect } from "react";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import SellIn from "./components/SellIn";
import SellOut from "./components/SellOut";
import ImportData from "./components/ImportData";
import Reports from "./components/Reports";
import Metas from "./components/Metas";
import { DashboardState, SellInOrder, SellOutData, Distributor, Goal } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [state, setState] = useState<DashboardState>({
    distributors: {
      "MAFRIO ALAGOAS": { sellOut: null, sellInOrders: [], goals: [] },
      "AÇAI SERGIPE": { sellOut: null, sellInOrders: [], goals: [] }
    },
    selectedDistributor: "TODOS",
    filterMode: "MES",
    selectedYear: "2026",
    selectedMonth: "mar"
  });

  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem("camil_dashboard_state");
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Migration check: if old state format, reset or adapt
        if (!parsed.distributors) {
          localStorage.removeItem("camil_dashboard_state");
          return;
        }
        setState(parsed);
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  // Save state to localStorage on change
  useEffect(() => {
    localStorage.setItem("camil_dashboard_state", JSON.stringify(state));
  }, [state]);

  const handleAddOrder = (order: Omit<SellInOrder, "id">, distributor?: Distributor) => {
    const targetDistributor = distributor || (state.selectedDistributor !== "TODOS" ? state.selectedDistributor : null);

    if (!targetDistributor) {
      alert("Por favor, selecione um distribuidor específico para adicionar um pedido.");
      return;
    }

    const newOrder: SellInOrder = {
      ...order,
      id: Math.random().toString(36).substr(2, 9)
    };

    setState(prev => ({
      ...prev,
      distributors: {
        ...prev.distributors,
        [targetDistributor as Distributor]: {
          ...prev.distributors[targetDistributor as Distributor],
          sellInOrders: [newOrder, ...prev.distributors[targetDistributor as Distributor].sellInOrders]
        }
      }
    }));
  };

  const handleUpdateOrder = (order: SellInOrder) => {
    setState(prev => {
      const newDistributors = { ...prev.distributors };
      Object.keys(newDistributors).forEach(key => {
        const dist = key as Distributor;
        const index = newDistributors[dist].sellInOrders.findIndex(o => o.id === order.id);
        if (index !== -1) {
          const updatedOrders = [...newDistributors[dist].sellInOrders];
          updatedOrders[index] = order;
          newDistributors[dist] = {
            ...newDistributors[dist],
            sellInOrders: updatedOrders
          };
        }
      });
      return { ...prev, distributors: newDistributors };
    });
  };

  const handleDeleteOrder = (id: string) => {
    setState(prev => {
      const newDistributors = { ...prev.distributors };
      Object.keys(newDistributors).forEach(key => {
        const dist = key as Distributor;
        newDistributors[dist] = {
          ...newDistributors[dist],
          sellInOrders: newDistributors[dist].sellInOrders.filter(o => o.id !== id)
        };
      });
      return { ...prev, distributors: newDistributors };
    });
  };

  const handleDataImported = (data: SellOutData, distributor: Distributor) => {
    setState(prev => ({
      ...prev,
      distributors: {
        ...prev.distributors,
        [distributor]: {
          ...prev.distributors[distributor],
          sellOut: data
        }
      },
      selectedDistributor: distributor
    }));
    setActiveTab("dashboard");
  };

  const handleAddGoal = (goal: Omit<Goal, "id">) => {
    const targetDistributor = state.selectedDistributor !== "TODOS" ? state.selectedDistributor : null;
    if (!targetDistributor) return;

    const newGoal: Goal = {
      ...goal,
      id: Math.random().toString(36).substr(2, 9)
    };

    setState(prev => ({
      ...prev,
      distributors: {
        ...prev.distributors,
        [targetDistributor as Distributor]: {
          ...prev.distributors[targetDistributor as Distributor],
          goals: [...prev.distributors[targetDistributor as Distributor].goals, newGoal]
        }
      }
    }));
  };

  const handleDeleteGoal = (id: string) => {
    setState(prev => {
      const newDistributors = { ...prev.distributors };
      Object.keys(newDistributors).forEach(key => {
        const dist = key as Distributor;
        newDistributors[dist] = {
          ...newDistributors[dist],
          goals: newDistributors[dist].goals.filter(g => g.id !== id)
        };
      });
      return { ...prev, distributors: newDistributors };
    });
  };

  const handleDistributorChange = (distributor: Distributor | "TODOS") => {
    setState(prev => ({ ...prev, selectedDistributor: distributor }));
  };

  const handleFilterModeChange = (mode: any) => {
    setState(prev => ({ ...prev, filterMode: mode }));
  };

  const handleYearChange = (year: any) => {
    setState(prev => ({ ...prev, selectedYear: year }));
  };

  const handleMonthChange = (month: any) => {
    setState(prev => ({ ...prev, selectedMonth: month }));
  };

  const renderContent = () => {
    const currentDistributorData = state.selectedDistributor === "TODOS" 
      ? null // Dashboard will handle aggregation
      : state.distributors[state.selectedDistributor as Distributor];

    switch (activeTab) {
      case "dashboard":
        return <Dashboard state={state} />;
      case "sell-in":
        return (
          <SellIn 
            filterMode={state.filterMode}
            selectedYear={state.selectedYear}
            selectedMonth={state.selectedMonth}
            orders={state.selectedDistributor === "TODOS" 
              ? Object.values(state.distributors).flatMap(d => (d as any).sellInOrders)
              : state.distributors[state.selectedDistributor as Distributor].sellInOrders
            } 
            onAddOrder={handleAddOrder} 
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder} 
            selectedDistributor={state.selectedDistributor}
            distributors={Object.keys(state.distributors) as Distributor[]}
          />
        );
      case "sell-out":
        return (
          <SellOut 
            filterMode={state.filterMode}
            selectedYear={state.selectedYear}
            selectedMonth={state.selectedMonth}
            data={state.selectedDistributor === "TODOS" ? null : state.distributors[state.selectedDistributor as Distributor].sellOut} 
            selectedDistributor={state.selectedDistributor} 
          />
        );
      case "import":
        return <ImportData onDataImported={handleDataImported} />;
      case "reports":
        return <Reports state={state} />;
      case "metas":
        // Update current values for goals based on sellInOrders
        const stateWithUpdatedGoals = { ...state };
        Object.keys(stateWithUpdatedGoals.distributors).forEach(key => {
          const dist = key as Distributor;
          stateWithUpdatedGoals.distributors[dist].goals = stateWithUpdatedGoals.distributors[dist].goals.map(goal => {
            const current = stateWithUpdatedGoals.distributors[dist].sellInOrders
              .filter(o => {
                const [y, m] = o.date.split("-").map(Number);
                const monthKeys: any[] = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
                return y.toString() === goal.year && monthKeys[m - 1] === goal.month && o.category === goal.category;
              })
              .reduce((acc, o) => acc + o.value, 0);
            return { ...goal, current };
          });
        });

        return (
          <Metas 
            state={stateWithUpdatedGoals} 
            onAddGoal={handleAddGoal} 
            onDeleteGoal={handleDeleteGoal} 
          />
        );
      case "conta-corrente":
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8 bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <h2 className="text-2xl font-black text-gray-900 mb-2">Em breve</h2>
            <p className="text-gray-500 max-w-md">Esta funcionalidade está em desenvolvimento.</p>
          </div>
        );
      default:
        return <Dashboard state={state} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      selectedDistributor={state.selectedDistributor}
      onDistributorChange={handleDistributorChange}
      filterMode={state.filterMode}
      onFilterModeChange={handleFilterModeChange}
      selectedYear={state.selectedYear}
      onYearChange={handleYearChange}
      selectedMonth={state.selectedMonth}
      onMonthChange={handleMonthChange}
    >
      {renderContent()}
    </Layout>
  );
}
