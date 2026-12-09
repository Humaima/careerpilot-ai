export interface RoadmapTask {
  day: number;
  task: string;
  estimatedHours: number;
  deliverable: string;
  completionCriteria: string;
}

export interface RoadmapWeek {
  week: number;
  title: string;
  objective: string;
  tasks: RoadmapTask[];
}

export interface LearningRoadmap {
  goal: string;
  targetRole: string;
  totalDuration: string;
  weeks: RoadmapWeek[];
}
