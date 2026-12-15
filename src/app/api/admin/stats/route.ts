import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [
      categoriesWithCounts,
      inquiriesByStatus,
      projectReactionsCount,
      projectFeedbacksCount,
      videoReactionsCount,
      videoFeedbacksCount,
      totalProjects,
      totalServices,
      totalVideos,
      totalReviews,
      publishedReviews,
      totalPromos,
      activePromos,
    ] = await Promise.all([
      prisma.category.findMany({
        orderBy: { id: "asc" },
        include: {
          _count: {
            select: { projects: true },
          },
        },
      }),
      prisma.inquiry.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
      prisma.projectReaction.count(),
      prisma.projectFeedback.count(),
      prisma.videoReaction.count(),
      prisma.videoFeedback.count(),
      prisma.project.count(),
      prisma.service.count(),
      prisma.videoReel.count(),
      prisma.testimonial.count(),
      prisma.testimonial.count({ where: { featured: true } }),
      prisma.promotion.count(),
      prisma.promotion.count({ where: { active: true } }),
    ]);

    const categoryBreakdown = categoriesWithCounts.map((cat) => {
      const count = cat._count.projects;
      const share =
        totalProjects > 0 ? Math.round((count / totalProjects) * 1000) / 10 : 0;
      return {
        id: cat.id,
        name: cat.name,
        count,
        share,
      };
    });

    const statusMap: Record<string, number> = {
      NEW: 0,
      IN_PROGRESS: 0,
      COMPLETED: 0,
      ARCHIVED: 0,
    };
    for (const row of inquiriesByStatus) {
      statusMap[row.status] = row._count.id;
    }

    return NextResponse.json({
      categoryBreakdown,
      inquiryBreakdown: [
        { label: "New", key: "NEW", count: statusMap.NEW },
        { label: "In Progress", key: "IN_PROGRESS", count: statusMap.IN_PROGRESS },
        { label: "Completed", key: "COMPLETED", count: statusMap.COMPLETED },
        { label: "Archived", key: "ARCHIVED", count: statusMap.ARCHIVED },
      ],
      engagement: {
        designReactions: projectReactionsCount,
        designFeedbacks: projectFeedbacksCount,
        videoReactions: videoReactionsCount,
        videoFeedbacks: videoFeedbacksCount,
        totalInteractions:
          projectReactionsCount +
          projectFeedbacksCount +
          videoReactionsCount +
          videoFeedbacksCount,
      },
      totals: {
        projects: totalProjects,
        services: totalServices,
        videos: totalVideos,
        reviews: totalReviews,
        publishedReviews,
        promos: totalPromos,
        activePromos,
      },
      dbConnected: true,
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Failed to load studio analytics" },
      { status: 500 }
    );
  }
}

