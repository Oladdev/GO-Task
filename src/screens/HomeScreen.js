import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  SectionList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';
import TaskItem from '../components/TaskItem';
import SearchBar from '../components/SearchBar';
import FilterModal from '../components/FilterModal';
import ConfettiOverlay from '../components/ConfettiOverlay';
import { groupTasksByDate } from '../utils/dateHelpers';
import { borderRadius, spacing, shadows, layout } from '../theme/spacing';
import { textStyles } from '../theme/typography';

const HomeScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const {
    isLoading,
    searchQuery,
    setSearchQuery,
    getFilteredTasks,
    toggleComplete,
    deleteTask,
    getTodayStats,
    getOverdueTasks,
  } = useTasks();

  const overdueTasks = getOverdueTasks();

  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [lastAllComplete, setLastAllComplete] = useState(false);

  const filteredTasks = getFilteredTasks();
  const groupedTasks = groupTasksByDate(filteredTasks);
  const todayStats = getTodayStats();

  useEffect(() => {
    if (todayStats.allComplete && !lastAllComplete && todayStats.total > 0) {
      setShowConfetti(true);
    }
    setLastAllComplete(todayStats.allComplete);
  }, [todayStats.allComplete, todayStats.total]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const sections = [
    { title: 'Overdue', data: groupedTasks.overdue, icon: 'alert-circle', color: colors.error },
    { title: 'Today', data: groupedTasks.today, icon: 'today', color: colors.primary },
    { title: 'Tomorrow', data: groupedTasks.tomorrow, icon: 'calendar', color: colors.secondary },
    { title: 'Upcoming', data: groupedTasks.upcoming, icon: 'calendar-outline', color: colors.accent },
    { title: 'No Deadline', data: groupedTasks.noDate, icon: 'infinite', color: colors.textMuted },
  ].filter(section => section.data.length > 0);

  const renderSectionHeader = ({ section }) => (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <View style={styles.sectionHeaderContent}>
        <Ionicons name={section.icon} size={20} color={section.color} />
        <Text style={[styles.sectionTitle, { color: section.color }]}>
          {section.title}
        </Text>
        <View style={[styles.sectionBadge, { backgroundColor: section.color + '25' }]}>
          <Text style={[styles.sectionCount, { color: section.color }]}>
            {section.data.length}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderTask = ({ item }) => (
    <TaskItem
      task={item}
      onPress={() => navigation.navigate('AddEditTask', { taskId: item.id })}
      onToggleComplete={toggleComplete}
      onDelete={deleteTask}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIconContainer, { backgroundColor: colors.primary + '18' }]}>
        <Ionicons name="checkmark-done-circle" size={90} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
        No Tasks Yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
        Tap the + button to create your first task
      </Text>
    </View>
  );

  // Welcome banner shown at the top of the task list
  const renderBanner = () => (
    <View style={styles.bannerWrapper}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.welcomeCard, shadows.lg]}
      >
        <View style={styles.welcomeContent}>
          <Text style={styles.welcomeGreeting}>Welcome back! 👋</Text>
          <Text style={styles.welcomeMessage}>
            {todayStats.total > 0
              ? `${todayStats.pending} task${todayStats.pending !== 1 ? 's' : ''} remaining today`
              : 'No tasks scheduled for today'}
          </Text>
        </View>
        {todayStats.total > 0 && (
          <View style={styles.progressBadge}>
            <Text style={styles.progressPercent}>{todayStats.percentage}%</Text>
            <Text style={styles.progressLabel}>done</Text>
          </View>
        )}
      </LinearGradient>

      {/* ── Overdue alert banner ── */}
      {overdueTasks.length > 0 && (
        <View style={[styles.overdueBanner, { backgroundColor: colors.error + '18', borderColor: colors.error + '55' }]}>
          <Ionicons name="alert-circle" size={22} color={colors.error} />
          <View style={styles.overdueText}>
            <Text style={[styles.overdueTitle, { color: colors.error }]}>
              {overdueTasks.length} Overdue Task{overdueTasks.length !== 1 ? 's' : ''}
            </Text>
            <Text style={[styles.overdueSub, { color: colors.error }]}>
              {overdueTasks.slice(0, 2).map(t => t.title).join(', ')}{overdueTasks.length > 2 ? ` +${overdueTasks.length - 2} more` : ''}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={18} color={colors.error} />
        </View>
      )}

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() => setFilterModalVisible(true)}
        />
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {sections.length > 0 ? (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderTask}
          renderSectionHeader={renderSectionHeader}
          ListHeaderComponent={renderBanner}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.emptyScrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        >
          {renderBanner()}
          {renderEmptyState()}
        </ScrollView>
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }, shadows.xl]}
        onPress={() => navigation.navigate('AddEditTask')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
      />
      <ConfettiOverlay
        visible={showConfetti}
        onClose={() => setShowConfetti(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 110,
  },
  emptyScrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 110,
  },

  // Banner
  bannerWrapper: {
    marginBottom: spacing.base,
    paddingTop: spacing.base,
  },
  welcomeCard: {
    borderRadius: borderRadius['2xl'],
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 100,
  },
  welcomeContent: {
    flex: 1,
    paddingRight: spacing.md,
  },
  welcomeGreeting: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    marginBottom: 6,
    fontWeight: '500',
  },
  welcomeMessage: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 26,
  },
  progressBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    minWidth: 70,
  },
  progressPercent: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },

  // Overdue banner
  overdueBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  overdueText: {
    flex: 1,
  },
  overdueTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  overdueSub: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: 2,
    lineHeight: 18,
  },

  // Search
  searchContainer: {
    marginTop: spacing.base,
  },

  // Section headers
  sectionHeader: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  sectionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '700',
  },

  // Empty state
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['4xl'],
  },
  emptyIconContainer: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.xl,
  },

  // FAB
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing['2xl'],
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default HomeScreen;
