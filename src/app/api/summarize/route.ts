import { GoogleGenAI } from '@google/genai'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY 환경 변수가 설정되지 않았습니다.' },
      { status: 500 }
    )
  }

  let title: string
  let content: string

  try {
    const body = await request.json()
    title = body.title
    content = body.content

    if (!content?.trim()) {
      return Response.json(
        { error: '요약할 내용이 없습니다.' },
        { status: 400 }
      )
    }
  } catch {
    return Response.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 })
  }

  try {
    const ai = new GoogleGenAI({ apiKey })

    const prompt = `다음 메모를 한국어로 3~5문장으로 간결하게 요약해줘. 핵심 내용만 담아서 짧고 명확하게 작성해줘.

제목: ${title}

내용:
${content}`

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    })

    return Response.json({ summary: response.text })
  } catch (error) {
    console.error('Gemini API 요청 실패:', error)
    return Response.json(
      { error: 'AI 요약 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 502 }
    )
  }
}
