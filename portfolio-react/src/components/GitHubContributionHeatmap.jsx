import ContributionHeatmap from './ContributionHeatmap'
import useGitHubContributions from '../hooks/useGitHubContributions'

export default function GitHubContributionHeatmap({
  src = 'gh-contributions.json',
  username = 'himanshu-nakrani',
}) {
  const { data, error } = useGitHubContributions(username, src)
  if (error && !data) return null

  return (
    <ContributionHeatmap
      data={data}
      username={username}
      profileHref={`https://github.com/${username}`}
      title="Contribution heatmap"
      unitSingular="contribution"
      unitPlural="contributions"

      ariaLabel="GitHub daily contribution heatmap"
    />
  )
}