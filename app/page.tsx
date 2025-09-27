"use client";
import React, { useState, useEffect } from 'react';
import { PlusCircle, TrendingUp, TrendingDown, BarChart3, Package, DollarSign, Weight, Trash2, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

// Tipos TypeScript
interface Transaction {
  id: number;
  type: 'compra' | 'venda';
  material: string;
  price: number;
  weight: number;
  date: string;
  timestamp: number;
}

interface FormData {
  type: 'compra' | 'venda';
  material: string;
  price: string;
  weight: string;
}

interface Totals {
  totalCompras: number;
  totalVendas: number;
  pesoCompras: number;
  pesoVendas: number;
  lucro: number;
  pesoTotal: number;
}

interface ChartData {
  date: string;
  compras: number;
  vendas: number;
}

interface MaterialData {
  material: string;
  compras: number;
  vendas: number;
}

type ActiveTab = 'dashboard' | 'add' | 'history';

const ExpenseTracker: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState<FormData>({
    type: 'compra',
    material: '',
    price: '',
    weight: ''
  });

  // Simular carregamento de dados da API
  useEffect(() => {
    // Aqui você conectaria com sua API real
    const mockData: Transaction[] = [
      {
        id: 1,
        type: 'compra',
        material: 'Ferro',
        price: 1500.00,
        weight: 100,
        date: '2024-01-15',
        timestamp: new Date('2024-01-15').getTime()
      },
      {
        id: 2,
        type: 'venda',
        material: 'Alumínio',
        price: 2200.00,
        weight: 50,
        date: '2024-01-16',
        timestamp: new Date('2024-01-16').getTime()
      }
    ];
    setTransactions(mockData);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (): Promise<void> => {
    if (!formData.material || !formData.price || !formData.weight) {
      alert('Por favor, preencha todos os campos!');
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now(),
      type: formData.type,
      material: formData.material,
      price: parseFloat(formData.price),
      weight: parseFloat(formData.weight),
      date: new Date().toISOString().split('T')[0],
      timestamp: Date.now()
    };

    try {
      // Aqui você faria a chamada para sua API
      // const response = await fetch('/api/transactions', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(newTransaction)
      // });
      
      // Por enquanto, apenas adicionamos localmente
      setTransactions(prev => [...prev, newTransaction]);
      
      // Limpar formulário
      setFormData({
        type: 'compra',
        material: '',
        price: '',
        weight: ''
      });
      
      alert('Transação adicionada com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar transação:', error);
      alert('Erro ao salvar transação. Tente novamente.');
    }
  };

  // Função para iniciar o processo de deletar
  const handleDeleteClick = (transaction: Transaction): void => {
    setTransactionToDelete(transaction);
    setShowDeleteModal(true);
  };

  // Função para confirmar a exclusão
  const confirmDelete = async (): Promise<void> => {
    if (!transactionToDelete) return;

    try {
      // Aqui você faria a chamada para sua API para deletar
      // const response = await fetch(`/api/transactions/${transactionToDelete.id}`, {
      //   method: 'DELETE'
      // });
      
      // if (response.ok) {
      //   // Remove da lista local apenas se a API confirmar
      //   setTransactions(prev => prev.filter(t => t.id !== transactionToDelete.id));
      // }
      
      // Por enquanto, apenas removemos localmente
      setTransactions(prev => prev.filter(t => t.id !== transactionToDelete.id));
      
      alert('Transação excluída com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir transação:', error);
      alert('Erro ao excluir transação. Tente novamente.');
    } finally {
      setShowDeleteModal(false);
      setTransactionToDelete(null);
    }
  };

  // Função para cancelar a exclusão
  const cancelDelete = (): void => {
    setShowDeleteModal(false);
    setTransactionToDelete(null);
  };

  // Calcular totais
  const calculateTotals = (): Totals => {
    const totals = transactions.reduce((acc, transaction) => {
      if (transaction.type === 'compra') {
        acc.totalCompras += transaction.price;
        acc.pesoCompras += transaction.weight;
      } else {
        acc.totalVendas += transaction.price;
        acc.pesoVendas += transaction.weight;
      }
      return acc;
    }, { totalCompras: 0, totalVendas: 0, pesoCompras: 0, pesoVendas: 0 });

    return {
      ...totals,
      lucro: totals.totalVendas - totals.totalCompras,
      pesoTotal: totals.pesoVendas + totals.pesoCompras
    };
  };

  const totals: Totals = calculateTotals();

  // Preparar dados para o gráfico
  const prepareChartData = (): ChartData[] => {
    const groupedData: { [key: string]: ChartData } = transactions.reduce((acc, transaction) => {
      const date = transaction.date;
      if (!acc[date]) {
        acc[date] = { date, compras: 0, vendas: 0 };
      }
      if (transaction.type === 'compra') {
        acc[date].compras += transaction.price;
      } else {
        acc[date].vendas += transaction.price;
      }
      return acc;
    }, {} as { [key: string]: ChartData });

    return Object.values(groupedData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const chartData: ChartData[] = prepareChartData();

  // Preparar dados para gráfico de materiais
  const prepareMaterialData = (): MaterialData[] => {
    const materialData: { [key: string]: MaterialData } = transactions.reduce((acc, transaction) => {
      if (!acc[transaction.material]) {
        acc[transaction.material] = { material: transaction.material, compras: 0, vendas: 0 };
      }
      if (transaction.type === 'compra') {
        acc[transaction.material].compras += transaction.price;
      } else {
        acc[transaction.material].vendas += transaction.price;
      }
      return acc;
    }, {} as { [key: string]: MaterialData });

    return Object.values(materialData);
  };

  const materialData: MaterialData[] = prepareMaterialData();

  // Formatter para tooltip dos gráficos
  const formatTooltipValue = (value: number): string => {
    return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Material Tracker</h1>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('add')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'add'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Adicionar
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'history'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Histórico
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingDown className="h-8 w-8 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Compras</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R$ {totals.totalCompras.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Vendas</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R$ {totals.totalVendas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DollarSign className={`h-8 w-8 ${totals.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Lucro/Prejuízo</p>
                    <p className={`text-2xl font-bold ${totals.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      R$ {totals.lucro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Weight className="h-8 w-8 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Movimentado</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {totals.pesoTotal.toLocaleString('pt-BR')} kg
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Gráfico de Linha - Evolução Temporal */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Evolução das Transações</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => formatTooltipValue(value)} />
                    <Legend />
                    <Line type="monotone" dataKey="compras" stroke="#ef4444" name="Compras" strokeWidth={2} />
                    <Line type="monotone" dataKey="vendas" stroke="#10b981" name="Vendas" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Gráfico de Barras - Por Material */}
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Transações por Material</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={materialData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="material" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => formatTooltipValue(value)} />
                    <Legend />
                    <Bar dataKey="compras" fill="#ef4444" name="Compras" />
                    <Bar dataKey="vendas" fill="#10b981" name="Vendas" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Adicionar Transação */}
        {activeTab === 'add' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
              <div className="flex items-center mb-6">
                <PlusCircle className="h-8 w-8 text-blue-600 mr-3" />
                <h2 className="text-2xl font-bold text-gray-900">Adicionar Transação</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Transação
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="compra">Compra</option>
                    <option value="venda">Venda</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Material
                  </label>
                  <input
                    type="text"
                    name="material"
                    value={formData.material}
                    onChange={handleInputChange}
                    placeholder="Ex: Ferro, Alumínio, Cobre..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preço (R$)
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      step="0.01"
                      placeholder="0.00"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Peso (kg)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      step="0.01"
                      placeholder="0.00"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
                >
                  <PlusCircle className="h-5 w-5 mr-2" />
                  Adicionar Transação
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Histórico */}
        {activeTab === 'history' && (
          <div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Histórico de Transações</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Data
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Material
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Preço
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Peso
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(transaction.date).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              transaction.type === 'compra'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.material}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          R$ {transaction.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.weight.toLocaleString('pt-BR')} kg
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleDeleteClick(transaction)}
                            className="text-red-600 hover:text-red-900 transition-colors duration-200 p-1 rounded-md hover:bg-red-50"
                            title="Excluir transação"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {transactions.length === 0 && (
                  <div className="text-center py-12">
                    <Package className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma transação</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Comece adicionando uma compra ou venda.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteModal && transactionToDelete && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-auto">
            <div className="p-6">
              {/* Header do Modal */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-red-600" />
                  </div>
                  <h3 className="ml-3 text-lg font-semibold text-gray-900">
                    Confirmar Exclusão
                  </h3>
                </div>
                <button
                  onClick={cancelDelete}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Conteúdo do Modal */}
              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.
                </p>
                
                <div className="bg-gray-50 rounded-lg p-4 border">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Tipo:</span>
                      <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${
                        transactionToDelete.type === 'compra'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {transactionToDelete.type.charAt(0).toUpperCase() + transactionToDelete.type.slice(1)}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Material:</span>
                      <span className="ml-2 text-gray-900">{transactionToDelete.material}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Valor:</span>
                      <span className="ml-2 text-gray-900">
                        R$ {transactionToDelete.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Peso:</span>
                      <span className="ml-2 text-gray-900">{transactionToDelete.weight} kg</span>
                    </div>
                    <div className="col-span-2">
                      <span className="font-medium text-gray-600">Data:</span>
                      <span className="ml-2 text-gray-900">
                        {new Date(transactionToDelete.date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botões do Modal */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 flex items-center"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseTracker;