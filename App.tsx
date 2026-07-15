import { StatusBar } from 'expo-status-bar'
import { useEffect, useMemo, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native'
import {
  useFonts,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka'
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_900Black,
} from '@expo-google-fonts/nunito'
import * as SplashScreen from 'expo-splash-screen'
import { BeeMascot, BuzzingBee, HexBadge, HoneycombPattern } from './components/bee'
import { category as categoryTokens, colors, font } from './theme'

SplashScreen.preventAutoHideAsync().catch(() => {})

type Page = 'dashboard' | 'add' | 'recurring' | 'simulator' | 'calendar'
type TransactionType = 'income' | 'expense' | 'investment'

type Transaction = {
  id: string
  title: string
  amount: number
  type: TransactionType
  category: string
  date: string
  description?: string
}

type RecurringExpense = {
  id: string
  title: string
  amount: number
  category: string
  period: string
  active: boolean
  date: string
  description?: string
}

type Simulation = {
  months: number
  monthlyContribution: number
  rate: number
  startingBalance: number
}

const initialTransactions: Transaction[] = [
  { id: 't1', title: 'Salário', amount: 5200, type: 'income', category: 'Receita', date: '2026-07-01' },
  { id: 't2', title: 'Mercado da vila', amount: 380, type: 'expense', category: 'Alimentação', date: '2026-07-03' },
  { id: 't3', title: 'Aporte mensal', amount: 700, type: 'investment', category: 'Investimento', date: '2026-07-05' },
]

const initialRecurring: RecurringExpense[] = [
  { id: 'r1', title: 'Aluguel da cabana', amount: 1200, category: 'Casa', period: 'Mensal', active: true, date: '2026-07-05' },
  { id: 'r2', title: 'Conta de luz', amount: 220, category: 'Serviços', period: 'Mensal', active: true, date: '2026-07-10' },
  { id: 'r3', title: 'Assinatura mensal', amount: 65, category: 'Assinatura', period: 'Mensal', active: false, date: '2026-07-15' },
]

const initialSimulation: Simulation = {
  months: 12,
  monthlyContribution: 500,
  rate: 5,
  startingBalance: 3000,
}

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function getExpenseTone(categoryName: string) {
  switch (categoryName) {
    case 'Despesas fixas':
      return { background: colors.honeyPale, border: colors.honeyDeep, text: '#7A4D0B' }
    case 'Extras':
      return { background: colors.cloverPale, border: colors.clover, text: colors.cloverDeep }
    case 'Alimentação':
      return { background: colors.meadowPale, border: colors.meadow, text: colors.meadowDeep }
    default:
      return { background: colors.lavenderPale, border: colors.lavender, text: colors.lavenderDeep }
  }
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_900Black,
  })
  const [heroSize, setHeroSize] = useState({ width: 0, height: 0 })
  const [page, setPage] = useState<Page>('dashboard')
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>(initialRecurring)
  const [transactionMode, setTransactionMode] = useState<TransactionType>('income')
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [expenseType, setExpenseType] = useState<'Despesas fixas' | 'Extras' | 'Alimentação'>('Despesas fixas')
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))
  const [selectedOverviewDetail, setSelectedOverviewDetail] = useState<'income' | 'expense' | 'investment' | 'recurring' | 'net' | 'available' | 'balance' | null>('expense')
  const [simulation, setSimulation] = useState<Simulation>(initialSimulation)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userName, setUserName] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<Record<string, string>>({})
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [nameDraft, setNameDraft] = useState('')
  const [passwordDraft, setPasswordDraft] = useState('')
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {})
    }
  }, [fontsLoaded, fontError])

  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? window.localStorage.getItem('beeFinanceData') : null
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.transactions) setTransactions(parsed.transactions)
        if (parsed.recurringExpenses) setRecurringExpenses(parsed.recurringExpenses)
        if (parsed.simulation) setSimulation(parsed.simulation)
      }
      const savedAccounts = typeof window !== 'undefined' ? window.localStorage.getItem('beeFinanceAccounts') : null
      if (savedAccounts) setAccounts(JSON.parse(savedAccounts))
      const savedUser = typeof window !== 'undefined' ? window.localStorage.getItem('beeFinanceCurrentUser') : null
      if (savedUser) setUserName(savedUser)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('beeFinanceData', JSON.stringify({ transactions, recurringExpenses, simulation }))
      }
    } catch {
      // ignore
    }
  }, [transactions, recurringExpenses, simulation])

  const availableMonths = useMemo(() => {
    const months = new Set<string>([selectedMonth])
    transactions.forEach((item) => {
      if (item.date) months.add(item.date.slice(0, 7))
    })
    return Array.from(months).sort().reverse()
  }, [transactions, selectedMonth])

  const monthlyTotals = useMemo(() => {
    const monthTransactions = transactions.filter((item) => item.date.startsWith(selectedMonth))
    const income = monthTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
    const expense = monthTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
    const investment = monthTransactions.filter((item) => item.type === 'investment').reduce((sum, item) => sum + item.amount, 0)
    const recurring = recurringExpenses.filter((item) => item.active).reduce((sum, item) => sum + item.amount, 0)
    return {
      income,
      expense,
      investment,
      recurring,
      balance: income - expense - investment,
      net: income - expense,
      available: income - expense - recurring,
    }
  }, [transactions, recurringExpenses, selectedMonth])

  const simulationResult = useMemo(() => {
    const monthlyRate = simulation.rate / 100 / 12
    let total = simulation.startingBalance
    for (let i = 0; i < simulation.months; i += 1) {
      total = total * (1 + monthlyRate) + simulation.monthlyContribution
    }
    return total
  }, [simulation])

  const addTransaction = () => {
    const value = Number(amount.replace(',', '.'))
    const transactionCategory = transactionMode === 'expense' ? expenseType : category.trim()
    if (!title.trim() || !value || !transactionCategory) return

    const transaction: Transaction = {
      id: `${Date.now()}`,
      title: title.trim(),
      amount: value,
      type: transactionMode,
      category: transactionCategory,
      date: date || new Date().toISOString().slice(0, 10),
      description: description.trim() || undefined,
    }

    setTransactions((current) => [transaction, ...current])
    setTitle('')
    setAmount('')
    setCategory('')
    setDescription('')
  }

  const deleteTransaction = (id: string) => {
    setTransactions((current) => current.filter((item) => item.id !== id))
  }

  const deleteRecurringExpense = (id: string) => {
    setRecurringExpenses((current) => current.filter((item) => item.id !== id))
  }

  const editTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions((current) => current.map((t) => (t.id === id ? { ...t, ...updates } : t)))
  }

  const { width: screenWidth } = useWindowDimensions()
  const isWide = screenWidth >= 760

  const submitAuth = () => {
    const name = nameDraft.trim()
    const password = passwordDraft
    if (!name || !password) {
      setAuthError('Preencha nome e senha.')
      return
    }
    if (authMode === 'register') {
      if (accounts[name]) {
        setAuthError('Esse nome já está cadastrado.')
        return
      }
      const nextAccounts = { ...accounts, [name]: password }
      setAccounts(nextAccounts)
      try {
        if (typeof window !== 'undefined') window.localStorage.setItem('beeFinanceAccounts', JSON.stringify(nextAccounts))
      } catch {
        // ignore
      }
    } else if (accounts[name] !== password) {
      setAuthError('Nome ou senha incorretos.')
      return
    }
    setUserName(name)
    setAuthError('')
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem('beeFinanceCurrentUser', name)
    } catch {
      // ignore
    }
  }

  const logout = () => {
    setUserName(null)
    setNameDraft('')
    setPasswordDraft('')
    setAuthError('')
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem('beeFinanceCurrentUser')
    } catch {
      // ignore
    }
  }

  if (!fontsLoaded && !fontError) {
    return null
  }

  if (!userName) {
    return (
      <KeyboardAvoidingView style={styles.welcomePage} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar style="dark" />
        <MeadowDecor />
        <BeeMascot size={140} />
        <Text style={styles.welcomeTitle}>Bem-vindo à Bee Finance</Text>
        <Text style={styles.welcomeSubtitle}>{authMode === 'register' ? 'Crie sua conta para entrar na colmeia' : 'Entre com seu nome e senha'}</Text>
        <TextInput
          style={[styles.input, styles.welcomeInput]}
          value={nameDraft}
          onChangeText={setNameDraft}
          placeholder="Seu nome"
          placeholderTextColor={colors.inkFaint}
        />
        <TextInput
          style={[styles.input, styles.welcomeInput]}
          value={passwordDraft}
          onChangeText={setPasswordDraft}
          placeholder="Senha"
          placeholderTextColor={colors.inkFaint}
          secureTextEntry
          onSubmitEditing={submitAuth}
        />
        {!!authError && <Text style={styles.authError}>{authError}</Text>}
        <Pressable style={styles.ctaButton} onPress={submitAuth}>
          <Text style={styles.ctaText}>{authMode === 'register' ? 'Criar conta 🐝' : 'Entrar na colmeia 🐝'}</Text>
        </Pressable>
        <Pressable onPress={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setAuthError('') }}>
          <Text style={styles.authSwitch}>{authMode === 'register' ? 'Já tenho conta' : 'Criar uma conta nova'}</Text>
        </Pressable>
      </KeyboardAvoidingView>
    )
  }

  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />

      <MeadowDecor />
      <View
        style={styles.heroHeader}
        onLayout={(event) => setHeroSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
      >
        {heroSize.width > 0 && (
          <HoneycombPattern width={heroSize.width} height={heroSize.height} cellRadius={22} color={colors.honeyDeep} opacity={0.14} />
        )}
        <View style={[styles.heroBrand, isWide && styles.heroBrandWide]}>
          <View style={styles.heroLogoFrame}>
            <BeeMascot size={44} />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroTitle}>Bee Finance</Text>
            <Text style={styles.heroSubtitle}>Olá, {userName} — sua colmeia financeira</Text>
          </View>
          <BuzzingBee size={22} style={styles.heroBuzz} />
          <Pressable style={styles.menuButton} onPress={() => setSidebarOpen(true)}>
            <Text style={styles.menuButtonText}>☰</Text>
          </Pressable>
        </View>
      </View>

      {sidebarOpen && (
        <View style={styles.sidebarOverlay}>
          <Pressable style={styles.sidebarBackdrop} onPress={() => setSidebarOpen(false)} />
          <View style={styles.sidebarPanel}>
            <Text style={styles.sidebarTitle}>Navegar</Text>
            {(['dashboard', 'recurring', 'simulator', 'calendar'] as Page[]).map((pageKey) => (
              <Pressable
                key={pageKey}
                style={[styles.sidebarItem, page === pageKey && styles.sidebarItemActive]}
                onPress={() => {
                  setPage(pageKey)
                  setSidebarOpen(false)
                }}
              >
                <Text style={[styles.sidebarItemText, page === pageKey && styles.sidebarItemTextActive]}>{pageLabel(pageKey)}</Text>
              </Pressable>
            ))}
            <Pressable style={styles.sidebarItem} onPress={logout}>
              <Text style={styles.sidebarItemText}>Sair</Text>
            </Pressable>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={[styles.content, isWide && styles.contentWide]}>
        <View style={isWide && styles.contentInner}>
        {page === 'dashboard' && (
          <DashboardPage
            totals={monthlyTotals}
            transactions={transactions}
            recurring={recurringExpenses}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            availableMonths={availableMonths}
            selectedDetail={selectedOverviewDetail}
            onSelectDetail={setSelectedOverviewDetail}
            onDeleteTransaction={deleteTransaction}
            onDeleteRecurringExpense={deleteRecurringExpense}
            onEditTransaction={editTransaction}
          />
        )}
        {page === 'add' && (
          <AddPage
            transactionMode={transactionMode}
            setTransactionMode={setTransactionMode}
            title={title}
            amount={amount}
            category={category}
            date={date}
            description={description}
            expenseType={expenseType}
            onTitleChange={setTitle}
            onAmountChange={setAmount}
            onCategoryChange={setCategory}
            onDateChange={setDate}
            onDescriptionChange={setDescription}
            onExpenseTypeChange={setExpenseType}
            addTransaction={addTransaction}
            isWide={isWide}
          />
        )}
        {page === 'recurring' && (
          <RecurringPage recurring={recurringExpenses} setRecurring={setRecurringExpenses} />
        )}
        {page === 'simulator' && (
          <SimulatorPage simulation={simulation} setSimulation={setSimulation} futureValue={simulationResult} />
        )}
        {page === 'calendar' && (
          <CalendarPage
            transactions={transactions}
            recurring={recurringExpenses}
            onDeleteExpense={(id) => setTransactions((current) => current.filter((item) => item.id !== id))}
          />
        )}
        </View>
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => { setPage('add'); setSidebarOpen(false) }}>
        <HexBadge icon="＋" fg={colors.honeyDeep} bg={colors.honey} size={60} />
      </Pressable>
    </KeyboardAvoidingView>
  )
}

function pageLabel(page: Page) {
  switch (page) {
    case 'dashboard':
      return 'Colmeia'
    case 'add':
      return 'Adicionar'
    case 'recurring':
      return 'Mensais'
    case 'simulator':
      return 'Simular'
    case 'calendar':
      return 'Calendário'
  }
}

function DashboardPage({
  totals,
  transactions,
  recurring,
  selectedMonth,
  onMonthChange,
  availableMonths,
  selectedDetail,
  onSelectDetail,
  onDeleteTransaction,
  onDeleteRecurringExpense,
  onEditTransaction,
}: {
  totals: {
    income: number
    expense: number
    investment: number
    recurring: number
    balance: number
    net: number
    available: number
  }
  transactions: Transaction[]
  recurring: RecurringExpense[]
  selectedMonth: string
  onMonthChange: (value: string) => void
  availableMonths: string[]
  selectedDetail: 'income' | 'expense' | 'investment' | 'recurring' | 'net' | 'available' | 'balance' | null
  onSelectDetail: (value: 'income' | 'expense' | 'investment' | 'recurring' | 'net' | 'available' | 'balance' | null) => void
  onDeleteTransaction: (id: string) => void
  onDeleteRecurringExpense: (id: string) => void
  onEditTransaction?: (id: string, updates: Partial<Transaction>) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftAmount, setDraftAmount] = useState('')
  const [draftCategory, setDraftCategory] = useState('')
  const [draftDate, setDraftDate] = useState('')
  const monthTransactions = transactions.filter((item) => item.date.startsWith(selectedMonth))

  const detailEntries = (() => {
    switch (selectedDetail) {
      case 'income':
        return monthTransactions.filter((item) => item.type === 'income').map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'transaction' as const }))
      case 'expense':
        return monthTransactions.filter((item) => item.type === 'expense').map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'transaction' as const }))
      case 'investment':
        return monthTransactions.filter((item) => item.type === 'investment').map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'transaction' as const }))
      case 'recurring':
        return recurring.filter((item) => item.active).map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'recurring' as const }))
      case 'net':
        return monthTransactions.filter((item) => item.type === 'income' || item.type === 'expense').map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'transaction' as const }))
      case 'available':
        return [
          ...monthTransactions.filter((item) => item.type === 'expense').map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'transaction' as const })),
          ...recurring.filter((item) => item.active).map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'recurring' as const })),
        ]
      case 'balance':
        return monthTransactions.filter((item) => item.type === 'income' || item.type === 'investment' || item.type === 'expense').map((item) => ({ id: item.id, title: item.title, note: item.category, amount: item.amount, kind: 'transaction' as const }))
      default:
        return []
    }
  })()

  const detailTitle = {
    income: 'Receitas do mês',
    expense: 'Despesas do mês',
    investment: 'Investimentos do mês',
    recurring: 'Despesas fixas ativas',
    net: 'Movimentos líquidos',
    available: 'Disponível para o mês',
    balance: 'Resumo do saldo',
  }[selectedDetail || 'expense']

  return (
    <View>
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Visão geral</Text>
        <Text style={styles.sectionText}>Toque em um card para ver exatamente de onde veio o valor do mês.</Text>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Período</Text>
        <View style={styles.monthChipRow}>
          {availableMonths.map((month) => (
            <Pressable key={month} style={[styles.monthChip, selectedMonth === month && styles.monthChipSelected]} onPress={() => onMonthChange(month)}>
              <Text style={[styles.monthChipText, selectedMonth === month && styles.monthChipTextSelected]}>{month}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.gridRow}>
        <MetricCard
          label="Receitas"
          value={formatCurrency(totals.income)}
          accent={categoryTokens.income.fg}
          bg={categoryTokens.income.bg}
          icon={categoryTokens.income.icon}
          active={selectedDetail === 'income'}
          onPress={() => onSelectDetail(selectedDetail === 'income' ? null : 'income')}
        />
        <MetricCard
          label="Despesas"
          value={formatCurrency(totals.expense)}
          accent={categoryTokens.expense.fg}
          bg={categoryTokens.expense.bg}
          icon={categoryTokens.expense.icon}
          active={selectedDetail === 'expense'}
          onPress={() => onSelectDetail(selectedDetail === 'expense' ? null : 'expense')}
        />
      </View>
      <View style={styles.gridRow}>
        <MetricCard
          label="Saldo líquido"
          value={formatCurrency(totals.net)}
          accent={categoryTokens.net.fg}
          bg={categoryTokens.net.bg}
          icon={categoryTokens.net.icon}
          active={selectedDetail === 'net'}
          onPress={() => onSelectDetail(selectedDetail === 'net' ? null : 'net')}
        />
        <MetricCard
          label="Fixas"
          value={formatCurrency(totals.recurring)}
          accent={categoryTokens.recurring.fg}
          bg={categoryTokens.recurring.bg}
          icon={categoryTokens.recurring.icon}
          active={selectedDetail === 'recurring'}
          onPress={() => onSelectDetail(selectedDetail === 'recurring' ? null : 'recurring')}
        />
      </View>
      <View style={styles.gridRow}>
        <MetricCard
          label="Disponível"
          value={formatCurrency(totals.available)}
          accent={categoryTokens.available.fg}
          bg={categoryTokens.available.bg}
          icon={categoryTokens.available.icon}
          active={selectedDetail === 'available'}
          onPress={() => onSelectDetail(selectedDetail === 'available' ? null : 'available')}
        />
        <MetricCard
          label="Investido"
          value={formatCurrency(totals.investment)}
          accent={categoryTokens.investment.fg}
          bg={categoryTokens.investment.bg}
          icon={categoryTokens.investment.icon}
          active={selectedDetail === 'investment'}
          onPress={() => onSelectDetail(selectedDetail === 'investment' ? null : 'investment')}
        />
      </View>

      {selectedDetail && (
        <View style={styles.detailPanel}>
          <Text style={styles.sectionTitle}>{detailTitle}</Text>
          {detailEntries.length === 0 ? (
            <Text style={styles.emptyState}>🍂 Colmeia tranquila — nenhum registro para este período.</Text>
          ) : detailEntries.map((item) => (
            <View key={item.id} style={styles.detailListItem}>
              {editingId === item.id ? (
                <View style={styles.editCard}>
                  <TextInput style={styles.editInput} value={draftTitle} onChangeText={setDraftTitle} placeholder="Título" placeholderTextColor={colors.inkFaint} />
                  <TextInput style={styles.editInput} value={draftAmount} onChangeText={setDraftAmount} placeholder="Valor" keyboardType="numeric" placeholderTextColor={colors.inkFaint} />
                  <TextInput style={styles.editInput} value={draftCategory} onChangeText={setDraftCategory} placeholder="Categoria" placeholderTextColor={colors.inkFaint} />
                  <TextInput style={styles.editInput} value={draftDate} onChangeText={setDraftDate} placeholder="YYYY-MM-DD" placeholderTextColor={colors.inkFaint} />
                  <View style={styles.editActions}>
                    <Pressable style={[styles.smallButton, styles.saveButton]} onPress={() => {
                      const value = Number(draftAmount.replace(',', '.'))
                      if (!draftTitle.trim() || !Number.isFinite(value)) return
                      onEditTransaction && onEditTransaction(item.id, { title: draftTitle.trim(), amount: value, category: draftCategory.trim() || item.note, date: draftDate || undefined })
                      setEditingId(null)
                    }}>
                      <Text style={styles.saveButtonText}>Salvar</Text>
                    </Pressable>
                    <Pressable style={[styles.smallButton, styles.cancelButton]} onPress={() => setEditingId(null)}>
                      <Text style={styles.cancelButtonText}>Cancelar</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transactionTitle}>{item.title}</Text>
                    <Text style={styles.transactionCategory}>{item.note}</Text>
                  </View>
                  <View style={styles.detailActions}>
                    <Text style={styles.transactionAmount}>{formatCurrency(item.amount)}</Text>
                    {item.kind === 'transaction' && (
                      <Pressable style={styles.editButton} onPress={() => {
                        const tx = transactions.find((t) => t.id === item.id)
                        setEditingId(item.id)
                        setDraftTitle(tx ? tx.title : item.title)
                        setDraftAmount(tx ? String(tx.amount) : String(item.amount))
                        setDraftCategory(tx ? tx.category : item.note)
                        setDraftDate(tx ? tx.date : '')
                      }}>
                        <Text style={styles.editButtonText}>Editar</Text>
                      </Pressable>
                    )}
                    <Pressable style={styles.deletePill} onPress={() => item.kind === 'recurring' ? onDeleteRecurringExpense(item.id) : onDeleteTransaction(item.id)}>
                      <Text style={styles.deletePillText}>Excluir</Text>
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Movimentos recentes</Text>
      </View>
      {monthTransactions.slice(0, 4).map((item) => (
        <TransactionCard key={item.id} transaction={item} />
      ))}
    </View>
  )
}

function AddPage({
  transactionMode,
  setTransactionMode,
  title,
  amount,
  category,
  date,
  description,
  expenseType,
  onTitleChange,
  onAmountChange,
  onCategoryChange,
  onDateChange,
  onDescriptionChange,
  onExpenseTypeChange,
  addTransaction,
  isWide,
}: {
  transactionMode: TransactionType
  setTransactionMode: (mode: TransactionType) => void
  title: string
  amount: string
  category: string
  date: string
  description: string
  expenseType: 'Despesas fixas' | 'Extras' | 'Alimentação'
  onTitleChange: (value: string) => void
  onAmountChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onDateChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onExpenseTypeChange: (value: 'Despesas fixas' | 'Extras' | 'Alimentação') => void
  addTransaction: () => void
  isWide: boolean
}) {
  return (
    <View>
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Adicionar movimento</Text>
        <Text style={styles.sectionText}>Registre sua receita, dívida ou investimento do mês.</Text>
      </View>

      <View style={[styles.transactionTypeRow, isWide && styles.transactionTypeRowLarge]}>
        <TypeButton selected={transactionMode === 'income'} label="Receita" onPress={() => setTransactionMode('income')} color={categoryTokens.income.fg} />
        <TypeButton selected={transactionMode === 'expense'} label="Despesa" onPress={() => setTransactionMode('expense')} color={categoryTokens.expense.fg} />
        <TypeButton selected={transactionMode === 'investment'} label="Investimento" onPress={() => setTransactionMode('investment')} color={categoryTokens.investment.fg} />
      </View>

      {transactionMode === 'expense' && (
        <View style={styles.expenseTypeRow}>
          {(['Despesas fixas', 'Extras', 'Alimentação'] as const).map((option) => (
            <ExpenseTypeButton
              key={option}
              label={option}
              selected={expenseType === option}
              onPress={() => onExpenseTypeChange(option)}
            />
          ))}
        </View>
      )}

      <View style={[styles.formRow, isWide && styles.formRowLarge]}>
        <Input label="Título" value={title} onChangeText={onTitleChange} placeholder="Ex: Venda de geleia" />
        <Input label="Valor" value={amount} onChangeText={onAmountChange} placeholder="0,00" keyboardType="numeric" />
        <DateInput label="Data" value={date} onChangeText={onDateChange} />
      </View>

      {transactionMode !== 'expense' && (
        <Input label="Categoria" value={category} onChangeText={onCategoryChange} placeholder="Ex: Receitas" />
      )}

      <Input label="Descrição (opcional)" value={description} onChangeText={onDescriptionChange} placeholder="Detalhes desse movimento" />

      <Pressable style={styles.ctaButton} onPress={addTransaction}>
        <Text style={styles.ctaText}>Registrar</Text>
      </Pressable>
    </View>
  )
}

function RecurringPage({
  recurring,
  setRecurring,
}: {
  recurring: RecurringExpense[]
  setRecurring: (updater: (current: RecurringExpense[]) => RecurringExpense[]) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftAmount, setDraftAmount] = useState('')
  const [draftCategory, setDraftCategory] = useState('')
  const [draftPeriod, setDraftPeriod] = useState('')
  const [draftDate, setDraftDate] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newAmount, setNewAmount] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [newPeriod, setNewPeriod] = useState('Mensal')
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10))

  const toggleExpense = (id: string) => {
    setRecurring((list) => list.map((item) => (item.id === id ? { ...item, active: !item.active } : item)))
  }

  const startEdit = (item: RecurringExpense) => {
    setEditingId(item.id)
    setDraftTitle(item.title)
    setDraftAmount(String(item.amount))
    setDraftCategory(item.category)
    setDraftPeriod(item.period)
    setDraftDate(item.date)
  }

  const cancelEdit = () => {
    setEditingId(null)
  }

  const saveEdit = (id: string) => {
    const value = Number(draftAmount.replace(',', '.'))
    if (!draftTitle.trim() || !Number.isFinite(value)) return

    setRecurring((list) =>
      list.map((item) =>
        item.id === id
          ? { ...item, title: draftTitle.trim(), amount: value, category: draftCategory.trim() || item.category, period: draftPeriod.trim() || item.period, date: draftDate || item.date }
          : item
      )
    )
    setEditingId(null)
  }

  const addRecurringExpense = () => {
    const value = Number(newAmount.replace(',', '.'))
    if (!newTitle.trim() || !Number.isFinite(value)) return

    const item: RecurringExpense = {
      id: `${Date.now()}`,
      title: newTitle.trim(),
      amount: value,
      category: newCategory.trim() || 'Geral',
      period: newPeriod.trim() || 'Mensal',
      active: true,
      date: newDate || new Date().toISOString().slice(0, 10),
    }

    setRecurring((list) => [item, ...list])
    setNewTitle('')
    setNewAmount('')
    setNewCategory('')
    setNewPeriod('Mensal')
    setNewDate(new Date().toISOString().slice(0, 10))
  }

  return (
    <View>
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Despesas mensais</Text>
        <Text style={styles.sectionText}>Adicione, ative, pause ou edite itens fixos para saber exatamente quanto o mês consome.</Text>
      </View>

      <View style={styles.addCard}>
        <Text style={styles.sectionTitle}>Adicionar item</Text>
        <TextInput
          style={styles.editInput}
          value={newTitle}
          onChangeText={setNewTitle}
          placeholder="Nome da despesa"
          placeholderTextColor={colors.inkFaint}
        />
        <TextInput
          style={styles.editInput}
          value={newAmount}
          onChangeText={setNewAmount}
          placeholder="Valor"
          keyboardType="numeric"
          placeholderTextColor={colors.inkFaint}
        />
        <TextInput
          style={styles.editInput}
          value={newCategory}
          onChangeText={setNewCategory}
          placeholder="Categoria"
          placeholderTextColor={colors.inkFaint}
        />
        <TextInput
          style={styles.editInput}
          value={newPeriod}
          onChangeText={setNewPeriod}
          placeholder="Período"
          placeholderTextColor={colors.inkFaint}
        />
        <DateInput label="Data" value={newDate} onChangeText={setNewDate} />
        <Pressable style={styles.addButton} onPress={addRecurringExpense}>
          <Text style={styles.addButtonText}>Adicionar</Text>
        </Pressable>
      </View>

      {recurring.map((item) => (
        <View key={item.id} style={styles.toggleRow}>
          {editingId === item.id ? (
            <View style={styles.editCard}>
              <TextInput
                style={styles.editInput}
                value={draftTitle}
                onChangeText={setDraftTitle}
                placeholder="Nome da despesa"
                placeholderTextColor={colors.inkFaint}
              />
              <TextInput
                style={styles.editInput}
                value={draftAmount}
                onChangeText={setDraftAmount}
                placeholder="Valor"
                keyboardType="numeric"
                placeholderTextColor={colors.inkFaint}
              />
              <TextInput
                style={styles.editInput}
                value={draftCategory}
                onChangeText={setDraftCategory}
                placeholder="Categoria"
                placeholderTextColor={colors.inkFaint}
              />
              <TextInput
                style={styles.editInput}
                value={draftPeriod}
                onChangeText={setDraftPeriod}
                placeholder="Período"
                placeholderTextColor={colors.inkFaint}
              />
              <DateInput label="Data" value={draftDate} onChangeText={setDraftDate} />
              <View style={styles.editActions}>
                <Pressable style={[styles.smallButton, styles.saveButton]} onPress={() => saveEdit(item.id)}>
                  <Text style={styles.saveButtonText}>Salvar</Text>
                </Pressable>
                <Pressable style={[styles.smallButton, styles.cancelButton]} onPress={cancelEdit}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.recurringInfo}>
                <Text style={styles.transactionTitle}>{item.title}</Text>
                <Text style={styles.transactionCategory}>{item.category} · {item.period} · dia {new Date(item.date).getDate()}</Text>
                <Text style={styles.transactionAmount}>{formatCurrency(item.amount)}</Text>
              </View>
              <View style={styles.actionGroup}>
                <Pressable style={styles.editButton} onPress={() => startEdit(item)}>
                  <Text style={styles.editButtonText}>Editar</Text>
                </Pressable>
                <Pressable style={styles.deleteButton} onPress={() => setRecurring((list) => list.filter((entry) => entry.id !== item.id))}>
                  <Text style={styles.deleteButtonText}>Excluir</Text>
                </Pressable>
                <Pressable style={[styles.toggleButton, item.active ? styles.toggleActive : styles.toggleInactive]} onPress={() => toggleExpense(item.id)}>
                  <Text style={styles.toggleText}>{item.active ? 'Ativo' : 'Pausado'}</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      ))}
    </View>
  )
}

function SimulatorPage({
  simulation,
  setSimulation,
  futureValue,
}: {
  simulation: Simulation
  setSimulation: (updater: (current: Simulation) => Simulation) => void
  futureValue: number
}) {
  return (
    <View>
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Simulação de investimento</Text>
        <Text style={styles.sectionText}>Veja quanto sua poupança pode florescer com aportes mensais e juros.</Text>
      </View>
      <Input label="Saldo inicial" value={String(simulation.startingBalance)} onChangeText={(value) => setSimulation((prev) => ({ ...prev, startingBalance: Number(value.replace(',', '.')) || 0 }))} placeholder="3000" keyboardType="numeric" />
      <Input label="Aporte mensal" value={String(simulation.monthlyContribution)} onChangeText={(value) => setSimulation((prev) => ({ ...prev, monthlyContribution: Number(value.replace(',', '.')) || 0 }))} placeholder="500" keyboardType="numeric" />
      <Input label="Taxa anual (%)" value={String(simulation.rate)} onChangeText={(value) => setSimulation((prev) => ({ ...prev, rate: Number(value.replace(',', '.')) || 0 }))} placeholder="5" keyboardType="numeric" />
      <Input label="Meses" value={String(simulation.months)} onChangeText={(value) => setSimulation((prev) => ({ ...prev, months: Number(value) || 0 }))} placeholder="12" keyboardType="numeric" />

      <View style={styles.simulationCard}>
        <Text style={styles.simulationLabel}>Valor projetado</Text>
        <Text style={styles.simulationValue}>{formatCurrency(futureValue)}</Text>
        <Text style={styles.simulationNote}>🍯 A colmeia que você está construindo para o futuro.</Text>
      </View>
    </View>
  )
}

function CalendarPage({
  transactions,
  recurring,
  onDeleteExpense,
}: {
  transactions: Transaction[]
  recurring: RecurringExpense[]
  onDeleteExpense: (id: string) => void
}) {
  const [viewing, setViewing] = useState<{ title: string; category: string; amount: number; date: string; description?: string } | null>(null)
  const now = new Date()
  const month = now.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const weeklyHeader = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

  type CalItem = { id: string; title: string; amount: number; category: string; date: string; description?: string; fixed?: boolean }

  const expensesByDay = transactions
    .filter((item) => item.type === 'expense')
    .reduce<Record<number, CalItem[]>>((acc, item) => {
      const d = new Date(item.date)
      if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
        acc[d.getDate()] = [...(acc[d.getDate()] || []), item]
      }
      return acc
    }, {})

  recurring
    .filter((item) => item.active)
    .forEach((item) => {
      const day = new Date(item.date).getDate()
      if (day >= 1 && day <= daysInMonth) {
        const entry: CalItem = { id: item.id, title: item.title, amount: item.amount, category: 'Despesas fixas', date: item.date, description: item.description, fixed: true }
        expensesByDay[day] = [...(expensesByDay[day] || []), entry]
      }
    })

  const monthlyExpenses = recurring
  const occasionalExpenses = transactions.filter((item) => item.type === 'expense')

  return (
    <View>
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Calendário de despesas</Text>
        <Text style={styles.sectionText}>Toque em uma despesa para ver os detalhes. Fixas e eventuais aparecem juntas no dia certo.</Text>
      </View>

      {viewing && (
        <View style={styles.detailPanel}>
          <View style={styles.transactionMeta}>
            <Text style={styles.transactionTitle}>{viewing.title}</Text>
            <Pressable onPress={() => setViewing(null)}><Text style={styles.calendarDeleteText}>✕</Text></Pressable>
          </View>
          <Text style={styles.transactionCategory}>{viewing.category} · {viewing.date}</Text>
          <Text style={styles.transactionAmount}>{formatCurrency(viewing.amount)}</Text>
          <Text style={styles.sectionText}>{viewing.description || 'Sem descrição.'}</Text>
        </View>
      )}

      <View style={styles.calendarHeader}>
        <Text style={styles.calendarMonth}>{month}</Text>
      </View>
      <View style={styles.calendarGrid}>
        {weeklyHeader.map((day) => (
          <Text key={day} style={styles.calendarWeekday}>{day}</Text>
        ))}
        {Array.from({ length: monthStart.getDay() }, (_, index) => (
          <View key={`blank-${index}`} style={styles.calendarCell} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1
          const dayExpenses = expensesByDay[day] || []
          return (
            <View key={day} style={styles.calendarCell}>
              <Text style={styles.calendarDay}>{day}</Text>
              {dayExpenses.slice(0, 2).map((item) => {
                const tone = getExpenseTone(item.category)
                return (
                  <Pressable key={item.id} style={[styles.calendarExpenseBadge, { backgroundColor: tone.background, borderColor: tone.border }]} onPress={() => setViewing(item)}>
                    <View style={styles.calendarExpenseLabel}>
                      <Text style={[styles.calendarExpense, { color: tone.text }]} numberOfLines={2}>{item.title}</Text>
                      <Text style={[styles.calendarExpenseValue, { color: tone.text }]}>{formatCurrency(item.amount)}</Text>
                    </View>
                    {!item.fixed && (
                      <Pressable style={styles.calendarDeleteButton} onPress={() => onDeleteExpense(item.id)}>
                        <Text style={styles.calendarDeleteText}>×</Text>
                      </Pressable>
                    )}
                  </Pressable>
                )
              })}
              {dayExpenses.length > 2 && <Text style={styles.calendarMore}>+{dayExpenses.length - 2} mais</Text>}
            </View>
          )
        })}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Despesas mensais</Text>
      </View>
      {monthlyExpenses.map((item) => (
        <ListItem key={item.id} icon={categoryTokens.recurring.icon} label={item.title} value={formatCurrency(item.amount)} note={`${item.category} · dia ${new Date(item.date).getDate()}`} />
      ))}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Despesas eventuais</Text>
      </View>
      {occasionalExpenses.map((item) => (
        <ListItem key={item.id} icon={categoryTokens.expense.icon} label={item.title} value={formatCurrency(item.amount)} note={`${item.category} · ${item.date}`} />
      ))}
    </View>
  )
}

function MetricCard({
  label,
  value,
  accent,
  bg,
  icon,
  active,
  onPress,
}: {
  label: string
  value: string
  accent: string
  bg: string
  icon: string
  active?: boolean
  onPress?: () => void
}) {
  return (
    <Pressable style={[styles.metricCard, { borderColor: accent }, active && styles.metricCardActive]} onPress={onPress}>
      <View style={styles.metricTop}>
        <HexBadge icon={icon} fg={accent} bg={bg} size={36} />
        <Text style={[styles.metricLabel, { color: accent }]}>{label}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
    </Pressable>
  )
}

function ListItem({ label, value, note, icon }: { label: string; value: string; note: string; icon?: string }) {
  return (
    <View style={styles.listItem}>
      <View style={styles.listItemRow}>
        {icon ? <Text style={styles.listItemIcon}>{icon}</Text> : null}
        <View>
          <Text style={styles.transactionTitle}>{label}</Text>
          <Text style={styles.transactionCategory}>{note}</Text>
        </View>
      </View>
      <Text style={styles.transactionAmount}>{value}</Text>
    </View>
  )
}

function TransactionCard({ transaction }: { transaction: Transaction }) {
  const tone = categoryTokens[transaction.type]
  return (
    <View style={styles.transactionCard}>
      <View style={[styles.transactionBanner, { backgroundColor: tone.fg }]}>
        <Text style={styles.transactionType}>
          {tone.icon} {transaction.type === 'income' ? 'Receita' : transaction.type === 'expense' ? 'Despesa' : 'Investimento'}
        </Text>
      </View>
      <View style={styles.transactionContent}>
        <Text style={styles.transactionTitle}>{transaction.title}</Text>
        <Text style={styles.transactionCategory}>{transaction.category}</Text>
      </View>
      <View style={styles.transactionMeta}>
        <Text style={styles.transactionAmount}>{formatCurrency(transaction.amount)}</Text>
        <Text style={styles.transactionDate}>{transaction.date}</Text>
      </View>
    </View>
  )
}

function TypeButton({ selected, label, onPress, color }: { selected: boolean; label: string; onPress: () => void; color: string }) {
  return (
    <Pressable style={[styles.typeButton, selected && { backgroundColor: color, borderColor: color }]} onPress={onPress}>
      <Text style={[styles.typeButtonText, selected && { color: '#FFFFFF' }]}>{label}</Text>
    </Pressable>
  )
}

function ExpenseTypeButton({ selected, label, onPress }: { selected: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable style={[styles.expenseTypeButton, selected ? styles.expenseTypeSelected : styles.expenseTypeUnselected]} onPress={onPress}>
      <Text style={[styles.expenseTypeText, selected && styles.expenseTypeTextSelected]}>{label}</Text>
    </Pressable>
  )
}

function DateInput({ label, value, onChangeText }: { label: string; value: string; onChangeText: (text: string) => void }) {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>{label}</Text>
        <input
          type="date"
          value={value}
          onChange={(event) => onChangeText(event.target.value)}
          style={{
            width: '100%',
            borderWidth: 1,
            borderColor: colors.honeyLine,
            borderRadius: 18,
            paddingLeft: 16,
            paddingRight: 16,
            paddingTop: 14,
            paddingBottom: 14,
            fontSize: 16,
            backgroundColor: colors.surface,
            color: colors.ink,
            fontFamily: font.body,
          }}
        />
      </View>
    )
  }

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="YYYY-MM-DD"
        inputMode="date"
        placeholderTextColor={colors.inkFaint}
      />
    </View>
  )
}

function Input({ label, value, onChangeText, placeholder, keyboardType }: { label: string; value: string; onChangeText: (text: string) => void; placeholder?: string; keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad' }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        placeholderTextColor={colors.inkFaint}
      />
    </View>
  )
}

function TabButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.tabButton, selected && styles.tabSelected]} onPress={onPress}>
      <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{label}</Text>
    </Pressable>
  )
}

function MeadowDecor() {
  return (
    <View style={[styles.decorations, { pointerEvents: 'none' }]}>
      <Text style={[styles.flower, styles.flowerTopLeft]}>🌸</Text>
      <Text style={[styles.flower, styles.flowerTopRight]}>🌼</Text>
      <Text style={[styles.flower, styles.flowerBottomLeft]}>🌺</Text>
      <Text style={[styles.flower, styles.flowerBottomRight]}>🌻</Text>
      <Text style={[styles.bee, styles.beeTopCenter]}>🐝</Text>
      <Text style={[styles.bee, styles.beeBottomCenter]}>🐝</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  welcomePage: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 14,
  },
  welcomeTitle: {
    fontSize: 24,
    fontFamily: font.displayBold,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 8,
  },
  welcomeSubtitle: {
    fontSize: 15,
    fontFamily: font.body,
    color: colors.inkSoft,
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeInput: {
    width: '100%',
    textAlign: 'center',
    marginBottom: 4,
  },
  authError: {
    color: colors.cloverDeep,
    fontFamily: font.bodySemibold,
    fontSize: 13,
  },
  authSwitch: {
    color: colors.honeyDeep,
    fontFamily: font.bodyBold,
    fontSize: 14,
    marginTop: 4,
  },
  heroHeader: {
    paddingTop: 50,
    paddingHorizontal: 24,
    paddingBottom: 18,
    backgroundColor: colors.surfaceAlt,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: colors.honeyDeep,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  heroBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroBrandWide: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  heroLogoFrame: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.honeyLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 27,
    fontFamily: font.displayBold,
    color: colors.ink,
    letterSpacing: 0.3,
  },
  heroSubtitle: {
    marginTop: 3,
    fontSize: 13.5,
    color: colors.inkSoft,
    lineHeight: 19,
    fontFamily: font.bodyBold,
  },
  heroBuzz: {
    marginRight: 2,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.honey,
  },
  menuButtonText: {
    fontSize: 18,
    color: colors.ink,
    fontFamily: font.bodyBold,
  },
  sidebarOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    flexDirection: 'row',
  },
  sidebarBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(74, 53, 32, 0.32)',
  },
  sidebarPanel: {
    width: 250,
    backgroundColor: colors.surfaceAlt,
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 24,
    borderTopLeftRadius: 28,
    borderBottomLeftRadius: 28,
    borderWidth: 1,
    borderColor: colors.honeyLine,
  },
  sidebarTitle: {
    fontSize: 18,
    fontFamily: font.displayBold,
    color: colors.ink,
    marginBottom: 16,
  },
  sidebarItem: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 10,
    backgroundColor: colors.creamDeep,
  },
  sidebarItemActive: {
    backgroundColor: colors.honeyPale,
  },
  sidebarItemText: {
    fontSize: 15,
    fontFamily: font.bodyBold,
    color: colors.inkSoft,
  },
  sidebarItemTextActive: {
    color: colors.ink,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    elevation: 6,
    shadowColor: colors.honeyDeep,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  contentWide: {
    alignItems: 'center',
  },
  contentInner: {
    width: '100%',
    maxWidth: 640,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 26,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.honeyLine,
    shadowColor: colors.honeyDeep,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 19,
    fontFamily: font.displayBold,
    color: colors.ink,
  },
  sectionText: {
    marginTop: 8,
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: font.body,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
    marginBottom: 14,
  },
  metricCard: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 22,
    padding: 16,
    backgroundColor: colors.surface,
  },
  metricCardActive: {
    backgroundColor: colors.honeyTint,
  },
  metricTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  monthChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  monthChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.creamDeep,
    borderWidth: 1,
    borderColor: colors.honeyLine,
  },
  monthChipSelected: {
    backgroundColor: colors.honey,
    borderColor: colors.honeyDeep,
  },
  monthChipText: {
    color: colors.inkSoft,
    fontFamily: font.bodyBold,
  },
  monthChipTextSelected: {
    color: colors.ink,
  },
  detailPanel: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.honeyLine,
    padding: 16,
    marginBottom: 18,
  },
  detailListItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.creamDeep,
  },
  detailActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  deletePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.cloverPale,
    borderWidth: 1,
    borderColor: colors.clover,
  },
  deletePillText: {
    color: colors.cloverDeep,
    fontFamily: font.bodyBold,
    fontSize: 12,
  },
  emptyState: {
    marginTop: 10,
    color: colors.inkSoft,
    fontSize: 14,
    fontFamily: font.body,
  },
  metricLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: font.bodyBold,
  },
  metricValue: {
    fontSize: 21,
    fontFamily: font.displayBold,
    color: colors.ink,
  },
  transactionTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  transactionTypeRowLarge: {
    gap: 18,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.honeyLine,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.honeyDeep,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  typeButtonText: {
    color: colors.ink,
    fontFamily: font.bodyBold,
  },
  expenseTypeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  expenseTypeButton: {
    flex: 1,
    minWidth: 100,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.honeyLine,
    alignItems: 'center',
    backgroundColor: colors.honeyPale,
  },
  expenseTypeSelected: {
    backgroundColor: colors.honey,
    borderColor: colors.honeyDeep,
  },
  expenseTypeUnselected: {
    backgroundColor: colors.honeyPale,
  },
  expenseTypeText: {
    color: colors.ink,
    fontFamily: font.bodySemibold,
    textAlign: 'center',
  },
  expenseTypeTextSelected: {
    color: colors.ink,
  },
  formRow: {
    gap: 12,
    marginBottom: 16,
  },
  formRowLarge: {
    flexDirection: 'row',
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    color: colors.inkSoft,
    marginBottom: 6,
    fontFamily: font.bodyBold,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.honeyLine,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.ink,
    fontFamily: font.body,
  },
  ctaButton: {
    marginBottom: 24,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: colors.honey,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.honeyDeep,
    shadowColor: colors.honeyDeep,
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  ctaText: {
    color: colors.ink,
    fontFamily: font.displayBold,
    fontSize: 16,
  },
  transactionCard: {
    borderRadius: 24,
    backgroundColor: colors.surface,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.honeyLine,
  },
  transactionBanner: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottomLeftRadius: 16,
    borderTopRightRadius: 22,
  },
  transactionType: {
    fontSize: 11,
    fontFamily: font.bodyBold,
    color: colors.surface,
  },
  transactionContent: {
    marginBottom: 14,
  },
  transactionTitle: {
    fontSize: 17,
    fontFamily: font.bodyBold,
    color: colors.ink,
  },
  transactionCategory: {
    marginTop: 4,
    color: colors.inkSoft,
    fontSize: 13,
    fontFamily: font.body,
  },
  transactionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionAmount: {
    fontSize: 16,
    fontFamily: font.bodyBold,
    color: colors.ink,
  },
  transactionDate: {
    fontSize: 13,
    color: colors.inkSoft,
    fontFamily: font.body,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: colors.honeyPale,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.honeyLine,
  },
  tabSelected: {
    backgroundColor: colors.honey,
    borderColor: colors.honeyDeep,
  },
  tabText: {
    color: colors.inkSoft,
    fontFamily: font.bodyBold,
  },
  tabTextSelected: {
    color: colors.ink,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.honeyLine,
    marginBottom: 12,
  },
  recurringInfo: {
    flex: 1,
    marginRight: 12,
  },
  addCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.lavenderPale,
    padding: 16,
    marginBottom: 12,
    gap: 8,
  },
  addButton: {
    backgroundColor: colors.honey,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.honeyDeep,
  },
  addButtonText: {
    color: colors.ink,
    fontFamily: font.bodyBold,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editButton: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.honeyPale,
  },
  editButtonText: {
    color: colors.honeyDeep,
    fontFamily: font.bodyBold,
    fontSize: 12,
  },
  deleteButton: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.creamDeep,
    borderWidth: 1,
    borderColor: colors.honeyDeep,
  },
  deleteButtonText: {
    color: colors.honeyDeep,
    fontFamily: font.bodyBold,
    fontSize: 12,
  },
  editCard: {
    flex: 1,
    gap: 8,
  },
  editInput: {
    borderWidth: 1,
    borderColor: colors.honeyLine,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    color: colors.ink,
    fontFamily: font.body,
  },
  editActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: colors.honey,
  },
  saveButtonText: {
    color: colors.ink,
    fontFamily: font.bodyBold,
  },
  cancelButton: {
    backgroundColor: colors.creamDeep,
  },
  cancelButtonText: {
    color: colors.inkSoft,
    fontFamily: font.bodyBold,
  },
  toggleButton: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toggleActive: {
    backgroundColor: colors.honey,
  },
  toggleInactive: {
    backgroundColor: colors.honeyLine,
  },
  toggleText: {
    fontFamily: font.bodyBold,
    color: colors.ink,
  },
  simulationCard: {
    marginTop: 20,
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.honeyLine,
  },
  simulationLabel: {
    fontSize: 14,
    fontFamily: font.bodyBold,
    color: colors.inkSoft,
    marginBottom: 8,
  },
  simulationValue: {
    fontSize: 28,
    fontFamily: font.displayBold,
    color: colors.ink,
  },
  simulationNote: {
    marginTop: 8,
    color: colors.inkSoft,
    fontSize: 13,
    fontFamily: font.body,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.honeyLine,
    marginBottom: 12,
  },
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listItemIcon: {
    fontSize: 20,
  },
  decorations: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 0,
  },
  flower: {
    position: 'absolute',
    fontSize: 42,
    opacity: 0.9,
  },
  bee: {
    position: 'absolute',
    fontSize: 22,
    opacity: 0.95,
  },
  flowerTopLeft: {
    top: 14,
    left: 14,
  },
  flowerTopRight: {
    top: 16,
    right: 18,
  },
  flowerBottomLeft: {
    bottom: 18,
    left: 10,
  },
  flowerBottomRight: {
    bottom: 20,
    right: 14,
  },
  beeTopCenter: {
    top: 86,
    right: 72,
  },
  beeBottomCenter: {
    bottom: 34,
    left: 74,
  },
  calendarHeader: {
    marginBottom: 12,
    padding: 18,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.honeyLine,
  },
  calendarMonth: {
    fontSize: 18,
    fontFamily: font.displayBold,
    color: colors.ink,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.honeyLine,
    padding: 12,
    marginBottom: 18,
  },
  calendarWeekday: {
    width: '14.28%',
    textAlign: 'center',
    fontFamily: font.bodyBold,
    color: colors.inkSoft,
    marginBottom: 8,
  },
  calendarCell: {
    width: '14.28%',
    minHeight: 80,
    padding: 8,
    marginBottom: 8,
    borderRadius: 18,
    backgroundColor: colors.surfaceAlt,
  },
  calendarDay: {
    fontSize: 12,
    fontFamily: font.bodyBold,
    color: colors.ink,
    marginBottom: 4,
  },
  calendarExpenseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginBottom: 4,
  },
  calendarExpenseLabel: {
    flex: 1,
    marginRight: 4,
    minWidth: 0,
  },
  calendarExpense: {
    fontSize: 10,
    fontFamily: font.bodyBold,
    lineHeight: 12,
  },
  calendarExpenseValue: {
    fontSize: 9,
    fontFamily: font.bodyBold,
    marginTop: 1,
    lineHeight: 10,
  },
  calendarDeleteButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(74, 53, 32, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDeleteText: {
    fontSize: 12,
    color: colors.ink,
    fontFamily: font.bodyBold,
    lineHeight: 12,
  },
  calendarMore: {
    marginTop: 4,
    fontSize: 10,
    color: colors.inkSoft,
    fontFamily: font.body,
  },
})
