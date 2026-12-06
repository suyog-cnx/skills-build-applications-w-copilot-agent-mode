import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string): Error & { status: number } {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

function positiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError(400, 'Activity data is required');
  const { userId, teamId, type, minutes } = input as Record<string, unknown>;

  if (!isObjectId(userId) || !isObjectId(teamId)) throw httpError(400, 'Valid userId and teamId are required');
  if (typeof type !== 'string' || !type.trim()) throw httpError(400, 'Activity type is required');
  if (!positiveNumber(minutes)) throw httpError(400, 'Activity minutes must be a positive number');

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user) throw httpError(404, 'User not found');
  if (!team) throw httpError(404, 'Team not found');

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError(400, 'Team data is required');
  const { name, mascot, members } = input as Record<string, unknown>;

  if (typeof name !== 'string' || !name.trim()) throw httpError(400, 'Team name is required');
  if (typeof mascot !== 'string' || !mascot.trim()) throw httpError(400, 'Team mascot is required');
  if (members !== undefined && !Array.isArray(members)) throw httpError(400, 'Team members must be an array');

  const memberIds = members as unknown[] | undefined;
  if (memberIds?.some((member) => !isObjectId(member))) throw httpError(400, 'Valid member IDs are required');
  const uniqueMemberIds = [...new Set((memberIds ?? []) as string[])];
  if (uniqueMemberIds.length > 0) {
    const existingMembers = await User.find({ _id: { $in: uniqueMemberIds } }).select('_id').lean();
    if (existingMembers.length !== uniqueMemberIds.length) throw httpError(404, 'One or more team members were not found');
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: uniqueMemberIds,
  });
  if (uniqueMemberIds.length > 0) {
    await User.updateMany({ _id: { $in: uniqueMemberIds } }, { $set: { team: team._id } });
  }
  return team.toObject();
}

export async function getLeaderboard() {
  const teams = await Team.find().lean();
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const pointsByTeam = new Map(totals.map((entry) => [entry._id.toString(), entry.totalPoints]));

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: pointsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.toLowerCase() }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = recentActivity?.type?.toLowerCase() ?? '';
  const enduranceTypes = new Set(['run', 'cycle', 'cycling', 'walk', 'walks', 'swim', 'cardio', 'dance']);
  const strengthTypes = new Set(['strength', 'lift', 'weight', 'weights', 'gym']);

  let focus = user.fitnessGoal?.toLowerCase() ?? '';
  if (enduranceTypes.has(activityType)) focus = 'endurance';
  if (strengthTypes.has(activityType)) focus = 'strength';

  const matching = await Workout.find(focus ? { focus } : {}).lean();
  const suggestions = matching.length > 0
    ? matching
    : await Workout.find().lean();

  return suggestions.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Your recent ${recentActivity.type} activity suggests this ${workout.focus} workout.`
      : `This workout matches your ${workout.focus} fitness goal.`,
  }));
}

export { User };
