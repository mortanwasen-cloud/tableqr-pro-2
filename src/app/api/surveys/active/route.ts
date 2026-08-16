import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    let activeSurvey = await prisma.survey.findFirst({
      where: { isActive: true },
      include: {
        questions: true,
      },
    });

    // Auto-seed default survey if none exists
    if (!activeSurvey) {
      activeSurvey = await prisma.survey.create({
        data: {
          title: 'Guest Dining & Experience Survey',
          isActive: true,
          questions: {
            create: [
              {
                question: 'How would you rate the taste and presentation of your meal?',
                type: 'rating',
              },
              {
                question: 'How satisfied were you with the speed of service?',
                type: 'rating',
              },
              {
                question: 'How would you rate the ease of ordering with TableQR?',
                type: 'rating',
              },
              {
                question: 'Any additional feedback or compliments for our chefs?',
                type: 'text',
              },
            ],
          },
        },
        include: {
          questions: true,
        },
      });
    }

    return NextResponse.json({
      data: activeSurvey,
      error: null,
    });
  } catch (error: any) {
    return NextResponse.json({
      data: null,
      error: error.message || 'Failed to retrieve active survey',
    }, { status: 500 });
  }
}
